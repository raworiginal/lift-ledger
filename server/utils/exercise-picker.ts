import { and, asc, desc, eq, isNotNull, sql } from "drizzle-orm";
import { exercises } from "../db/schema/exercises";
import { workouts, workoutSets } from "../db/schema/workouts";
import { exerciseSearchCondition } from "./exercises";
import type { WorkoutDb } from "./workouts";
import type { ExercisePickerOption } from "../../shared/types/workouts";

export async function searchPickerExercises(
  db: WorkoutDb,
  userId: string,
  search?: string,
): Promise<ExercisePickerOption[]> {
  const latest = db
    .selectDistinctOn([workoutSets.exerciseId], {
      exerciseId: workoutSets.exerciseId,
      workoutDate: workouts.workoutDate,
      completedAt: workouts.completedAt,
    })
    .from(workoutSets)
    .innerJoin(workouts, eq(workouts.id, workoutSets.workoutId))
    .where(and(eq(workouts.userId, userId), isNotNull(workouts.completedAt)))
    .orderBy(
      workoutSets.exerciseId,
      desc(workouts.workoutDate),
      desc(workouts.completedAt),
    )
    .as("latest_exercise_workout");

  return db
    .select({
      id: exercises.id,
      name: exercises.nameEn,
      equipment: exercises.equipment,
      recent: sql<boolean>`${latest.exerciseId} is not null`,
    })
    .from(exercises)
    .leftJoin(latest, eq(latest.exerciseId, exercises.id))
    .where(exerciseSearchCondition(search))
    .orderBy(
      sql`${latest.workoutDate} desc nulls last`,
      sql`${latest.completedAt} desc nulls last`,
      asc(exercises.nameEn),
      asc(exercises.id),
    )
    .limit(30);
}
