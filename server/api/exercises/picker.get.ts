import { db } from "@nuxthub/db";
import { searchPickerExercises } from "../../utils/exercise-picker";
import { exerciseListQuerySchema } from "../../utils/exercises";
import {
  authorizeWorkoutRequest,
  parseRequest,
} from "../../utils/workout-http";

const querySchema = exerciseListQuerySchema.pick({ search: true });

export default defineEventHandler(async (event) => {
  const userId = await authorizeWorkoutRequest(event);
  const { search } = parseRequest(querySchema, getQuery(event));
  return { items: await searchPickerExercises(db, userId, search) };
});
