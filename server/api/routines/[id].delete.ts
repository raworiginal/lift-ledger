import { db } from "@nuxthub/db";
import { routineIdSchema } from "../../../shared/validation/routines";
import { authorizeWorkoutRequest } from "../../utils/workout-http";
import { deleteRoutine } from "../../utils/routines";

export default defineEventHandler(async (event) => {
  const userId = await authorizeWorkoutRequest(event);
  const routineId = routineIdSchema.safeParse(getRouterParam(event, "id"));
  if (!routineId.success) {
    throw createError({ statusCode: 404, statusMessage: "Routine not found." });
  }
  await deleteRoutine(db, userId, routineId.data);
  setResponseStatus(event, 204);
  return null;
});
