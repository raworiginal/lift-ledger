import { and, asc, eq, inArray } from "drizzle-orm";
import type { db as hubDb } from "@nuxthub/db";
import { exercises } from "../db/schema/exercises";
import {
  routineExerciseAlternatives,
  routineExercises,
  routines,
} from "../db/schema/routines";
import type { Routine, RoutineInput } from "../../shared/types/routines";

export type RoutineDb = typeof hubDb;

async function loadRoutines(
  db: RoutineDb,
  userId: string,
  routineId?: string,
): Promise<Routine[]> {
  const rows = await db
    .select({
      id: routines.id,
      title: routines.title,
      focus: routines.focus,
    })
    .from(routines)
    .where(
      routineId
        ? and(eq(routines.userId, userId), eq(routines.id, routineId))
        : eq(routines.userId, userId),
    );

  if (rows.length === 0) return [];
  const ids = rows.map((routine) => routine.id);
  const exerciseRows = await db
    .select({
      routineId: routineExercises.routineId,
      exerciseId: routineExercises.exerciseId,
      position: routineExercises.position,
      name: exercises.nameEn,
      routineExerciseId: routineExercises.id,
    })
    .from(routineExercises)
    .innerJoin(exercises, eq(routineExercises.exerciseId, exercises.id))
    .where(inArray(routineExercises.routineId, ids))
    .orderBy(asc(routineExercises.position));
  const exerciseIds = exerciseRows.map(
    (exercise) => exercise.routineExerciseId,
  );
  const alternativeRows =
    exerciseIds.length === 0
      ? []
      : await db
          .select({
            routineExerciseId: routineExerciseAlternatives.routineExerciseId,
            id: exercises.id,
            name: exercises.nameEn,
            equipment: exercises.equipment,
            position: routineExerciseAlternatives.position,
          })
          .from(routineExerciseAlternatives)
          .innerJoin(
            exercises,
            eq(routineExerciseAlternatives.exerciseId, exercises.id),
          )
          .where(
            inArray(routineExerciseAlternatives.routineExerciseId, exerciseIds),
          )
          .orderBy(asc(routineExerciseAlternatives.position));
  const alternativesByExercise = new Map<
    string,
    Array<{ id: string; name: string; equipment: string | null }>
  >();
  for (const alternative of alternativeRows) {
    const list =
      alternativesByExercise.get(alternative.routineExerciseId) ?? [];
    list.push({
      id: alternative.id,
      name: alternative.name,
      equipment: alternative.equipment,
    });
    alternativesByExercise.set(alternative.routineExerciseId, list);
  }
  const exercisesByRoutine = new Map<string, Routine["exercises"]>();
  for (const exercise of exerciseRows) {
    const list = exercisesByRoutine.get(exercise.routineId) ?? [];
    list.push({
      exerciseId: exercise.exerciseId,
      name: exercise.name,
      alternatives:
        alternativesByExercise.get(exercise.routineExerciseId) ?? [],
    });
    exercisesByRoutine.set(exercise.routineId, list);
  }
  return rows.map((routine) => ({
    ...routine,
    exercises: exercisesByRoutine.get(routine.id) ?? [],
  }));
}

export function listRoutines(db: RoutineDb, userId: string) {
  return loadRoutines(db, userId);
}

export async function getRoutine(
  db: RoutineDb,
  userId: string,
  routineId: string,
) {
  return (await loadRoutines(db, userId, routineId))[0] ?? null;
}

export async function saveRoutine(
  db: RoutineDb,
  userId: string,
  input: RoutineInput,
  routineId?: string,
): Promise<Routine> {
  const exerciseIds = [
    ...new Set([
      ...input.exercises.map((exercise) => exercise.exerciseId),
      ...input.exercises.flatMap((exercise) => exercise.alternatives),
    ]),
  ];
  const catalogRows = await db
    .select({ id: exercises.id })
    .from(exercises)
    .where(inArray(exercises.id, exerciseIds));
  if (catalogRows.length !== exerciseIds.length) {
    throw createError({ statusCode: 400, statusMessage: "Unknown exercise." });
  }

  const routine = await db.transaction(async (tx) => {
    let id = routineId;
    if (routineId) {
      const [owned] = await tx
        .select({ id: routines.id })
        .from(routines)
        .where(and(eq(routines.id, routineId), eq(routines.userId, userId)))
        .limit(1);
      if (!owned) {
        throw createError({
          statusCode: 404,
          statusMessage: "Routine not found.",
        });
      }
      await tx
        .update(routines)
        .set({ title: input.title, focus: input.focus })
        .where(eq(routines.id, routineId));
      await tx
        .delete(routineExercises)
        .where(eq(routineExercises.routineId, routineId));
    } else {
      const [created] = await tx
        .insert(routines)
        .values({ userId, title: input.title, focus: input.focus })
        .returning({ id: routines.id });
      if (!created) throw new Error("Routine was not created.");
      id = created.id;
    }

    if (!id) throw new Error("Routine id is missing.");
    for (const [position, exercise] of input.exercises.entries()) {
      const [createdExercise] = await tx
        .insert(routineExercises)
        .values({ routineId: id, exerciseId: exercise.exerciseId, position })
        .returning({ id: routineExercises.id });
      if (!createdExercise)
        throw new Error("Routine exercise was not created.");
      if (exercise.alternatives.length > 0) {
        await tx.insert(routineExerciseAlternatives).values(
          exercise.alternatives.map((exerciseId, alternativePosition) => ({
            routineExerciseId: createdExercise.id,
            exerciseId,
            position: alternativePosition,
          })),
        );
      }
    }
    return id;
  });

  const saved = await getRoutine(db, userId, routine);
  if (!saved)
    throw createError({ statusCode: 404, statusMessage: "Routine not found." });
  return saved;
}

export async function deleteRoutine(
  db: RoutineDb,
  userId: string,
  routineId: string,
) {
  const deleted = await db
    .delete(routines)
    .where(and(eq(routines.id, routineId), eq(routines.userId, userId)))
    .returning({ id: routines.id });
  if (!deleted[0]) {
    throw createError({ statusCode: 404, statusMessage: "Routine not found." });
  }
}
