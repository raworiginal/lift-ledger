import { db } from "@nuxthub/db";
import {
  routineIdSchema,
  routineInputSchema,
} from "../../../shared/validation/routines";
import {
  authorizeWorkoutRequest,
  readRequestBody,
} from "../../utils/workout-http";
import { saveRoutine } from "../../utils/routines";

export default defineEventHandler(async (event) => {
  const userId = await authorizeWorkoutRequest(event);
  const routineId = routineIdSchema.safeParse(getRouterParam(event, "id"));
  if (!routineId.success) {
    throw createError({ statusCode: 404, statusMessage: "Routine not found." });
  }
  const body = await readRequestBody(event, routineInputSchema);
  return saveRoutine(db, userId, body, routineId.data);
});
