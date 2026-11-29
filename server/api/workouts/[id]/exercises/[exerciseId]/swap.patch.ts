import { db } from "@nuxthub/db";
import { swapExerciseRequestSchema } from "../../../../../../shared/validation/workouts";
import {
  authorizeWorkoutRequest,
  parseWorkoutId,
  readRequestBody,
  withWorkoutErrors,
} from "../../../../../utils/workout-http";
import { swapRoutineExercise } from "../../../../../utils/workouts";

export default defineEventHandler(async (event) => {
  const userId = await authorizeWorkoutRequest(event);
  const workoutId = parseWorkoutId(getRouterParam(event, "id"));
  const exerciseId = getRouterParam(event, "exerciseId");
  if (!exerciseId) {
    throw createError({
      statusCode: 404,
      statusMessage: "Exercise not found.",
    });
  }
  const body = await readRequestBody(event, swapExerciseRequestSchema);
  return withWorkoutErrors(() =>
    swapRoutineExercise(db, userId, workoutId, exerciseId, body),
  );
});
