import { db } from "@nuxthub/db";
import { authorizeWorkoutRequest } from "../../utils/workout-http";
import { listRoutines } from "../../utils/routines";

export default defineEventHandler(async (event) => {
  const userId = await authorizeWorkoutRequest(event);
  return { items: await listRoutines(db, userId) };
});
