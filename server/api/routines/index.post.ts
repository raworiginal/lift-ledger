import { db } from "@nuxthub/db";
import { routineInputSchema } from "../../../shared/validation/routines";
import {
  authorizeWorkoutRequest,
  readRequestBody,
} from "../../utils/workout-http";
import { saveRoutine } from "../../utils/routines";

export default defineEventHandler(async (event) => {
  const userId = await authorizeWorkoutRequest(event);
  const body = await readRequestBody(event, routineInputSchema);
  setResponseStatus(event, 201);
  return saveRoutine(db, userId, body);
});
