import {
  and,
  asc,
  desc,
  eq,
  gte,
  inArray,
  isNotNull,
  lte,
  or,
  sql,
} from "drizzle-orm";
import type { WorkoutUnit, WorkoutSummary } from "../../shared/types/workouts";
import { exercises } from "../db/schema/exercises";
import { workouts, workoutSets } from "../db/schema/workouts";
import type { WorkoutDb } from "./workouts";

const STALL_LOOKBACK = 3;

export interface RecentExerciseSessionRow {
  exerciseId: string;
  name: string;
  workoutId: string;
  workoutDate: string;
  completedAt: Date;
  unit: WorkoutUnit;
  position: number;
  weight: string;
  reps: number;
}

const summaryColumns = {
  id: workouts.id,
  workoutDate: workouts.workoutDate,
  focus: workouts.focus,
  unit: workouts.unit,
  completedAt: workouts.completedAt,
  setCount: sql<number>`(select count(*)::int from ${workoutSets} where ${workoutSets.workoutId} = ${sql.raw('"workouts"."id"')})`,
};

function toSummary(row: {
  id: string;
  workoutDate: string;
  focus: string;
  unit: WorkoutUnit;
  completedAt: Date | null;
  setCount: number;
}): WorkoutSummary {
  return {
    id: row.id,
    workoutDate: row.workoutDate,
    focus: row.focus,
    unit: row.unit,
    status: row.completedAt ? "completed" : "draft",
    completedAt: row.completedAt?.toISOString() ?? null,
    setCount: Number(row.setCount),
  };
}

export async function listActiveDays(
  db: WorkoutDb,
  userId: string,
  window: { start: string; end: string },
): Promise<{ activeDates: string[] }> {
  const rows = await db
    .selectDistinct({ workoutDate: workouts.workoutDate })
    .from(workouts)
    .where(
      and(
        eq(workouts.userId, userId),
        isNotNull(workouts.completedAt),
        gte(workouts.workoutDate, window.start),
        lte(workouts.workoutDate, window.end),
      ),
    )
    .orderBy(asc(workouts.workoutDate));

  return { activeDates: rows.map((row) => row.workoutDate) };
}

export async function listCompletedWorkoutsInWindow(
  db: WorkoutDb,
  userId: string,
  window: { start: string; end: string },
): Promise<WorkoutSummary[]> {
  const rows = await db
    .select(summaryColumns)
    .from(workouts)
    .where(
      and(
        eq(workouts.userId, userId),
        isNotNull(workouts.completedAt),
        gte(workouts.workoutDate, window.start),
        lte(workouts.workoutDate, window.end),
      ),
    )
    .orderBy(
      asc(workouts.workoutDate),
      asc(workouts.completedAt),
      asc(workouts.id),
    );

  return rows.map(toSummary);
}

export async function listProgressionFocuses(
  db: WorkoutDb,
  userId: string,
  window: { start: string; end: string },
): Promise<string[]> {
  const rows = await db
    .selectDistinct({ focus: workouts.focus })
    .from(workouts)
    .where(
      and(
        eq(workouts.userId, userId),
        isNotNull(workouts.completedAt),
        gte(workouts.workoutDate, window.start),
        lte(workouts.workoutDate, window.end),
      ),
    )
    .orderBy(asc(workouts.focus));

  return rows.map(({ focus }) => focus);
}

// Keep the last same-unit sessions available for stall detection even when
// those sessions predate the current progression window.
export async function listRecentExerciseSessions(
  db: WorkoutDb,
  userId: string,
  window: { start: string; end: string },
  focus?: string,
): Promise<RecentExerciseSessionRow[]> {
  const ranked = db.$with("ranked").as(
    db
      .select({
        exerciseId: workoutSets.exerciseId,
        workoutId: workouts.id,
        workoutDate: workouts.workoutDate,
        completedAt: workouts.completedAt,
        unit: workouts.unit,
        unitRank:
          sql`row_number() over (partition by ${workoutSets.exerciseId}, ${workouts.unit} order by ${workouts.workoutDate} desc, ${workouts.completedAt} desc, ${workouts.id} desc)`.as(
            "unit_rank",
          ),
      })
      .from(workoutSets)
      .innerJoin(workouts, eq(workouts.id, workoutSets.workoutId))
      .where(
        and(
          eq(workouts.userId, userId),
          isNotNull(workouts.completedAt),
          lte(workouts.workoutDate, window.end),
          focus ? eq(workouts.focus, focus) : undefined,
        ),
      )
      .groupBy(workoutSets.exerciseId, workouts.id),
  );

  const trainedInWindow = db
    .select({ exerciseId: ranked.exerciseId })
    .from(ranked)
    .where(gte(ranked.workoutDate, window.start));

  return db
    .with(ranked)
    .select({
      exerciseId: ranked.exerciseId,
      name: exercises.nameEn,
      workoutId: ranked.workoutId,
      workoutDate: ranked.workoutDate,
      completedAt: sql<Date>`${ranked.completedAt}`.mapWith(
        workouts.completedAt,
      ),
      unit: ranked.unit,
      position: workoutSets.position,
      weight: workoutSets.weight,
      reps: workoutSets.reps,
    })
    .from(ranked)
    .innerJoin(
      workoutSets,
      and(
        eq(workoutSets.workoutId, ranked.workoutId),
        eq(workoutSets.exerciseId, ranked.exerciseId),
      ),
    )
    .innerJoin(exercises, eq(exercises.id, ranked.exerciseId))
    .where(
      and(
        inArray(ranked.exerciseId, trainedInWindow),
        or(
          gte(ranked.workoutDate, window.start),
          lte(ranked.unitRank, STALL_LOOKBACK),
        ),
      ),
    )
    .orderBy(
      desc(ranked.workoutDate),
      desc(ranked.completedAt),
      desc(ranked.workoutId),
      asc(workoutSets.position),
    );
}
