import { db } from "@nuxthub/db";
import { progressionWindow } from "../../../shared/progression/progression";
import { activityQuerySchema } from "../../../shared/validation/workouts";
import { getTrainingPreferences } from "../../utils/preferences";
import { buildProgressionItems } from "../../utils/progression";
import { getRoutine } from "../../utils/routines";
import {
  authorizeWorkoutRequest,
  parseRequest,
  withWorkoutErrors,
} from "../../utils/workout-http";
import { listRecentExerciseSessions } from "../../utils/workouts";

export default defineEventHandler(async (event) => {
  const userId = await authorizeWorkoutRequest(event);
  const query = parseRequest(activityQuerySchema, getQuery(event));
  const window = progressionWindow(query.today);
  return withWorkoutErrors(async () => {
    const preferences = await getTrainingPreferences(db, userId);
    let exerciseIds: Set<string> | null = null;
    if (query.routineId) {
      const routine = await getRoutine(db, userId, query.routineId);
      if (!routine) {
        throw createError({
          statusCode: 404,
          statusMessage: "Routine not found.",
        });
      }
      exerciseIds = new Set(
        routine.exercises.map((exercise) => exercise.exerciseId),
      );
    }
    const rows = await listRecentExerciseSessions(
      db,
      userId,
      window,
      query.routineId,
    );
    return {
      preferences,
      items: buildProgressionItems(
        exerciseIds
          ? rows.filter((row) => exerciseIds?.has(row.exerciseId))
          : rows,
        preferences,
        window,
        30,
      ),
    };
  });
});
