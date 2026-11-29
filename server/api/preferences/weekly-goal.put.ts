import { db } from "@nuxthub/db";
import { weeklyTrainingGoalSchema } from "../../../shared/validation/workouts";
import {
  authorizeWorkoutRequest,
  readRequestBody,
} from "../../utils/workout-http";
import { saveWeeklyTrainingGoal } from "../../utils/weekly-training-goals";

export default defineEventHandler(async (event) => {
  const userId = await authorizeWorkoutRequest(event);
  const body = await readRequestBody(event, weeklyTrainingGoalSchema);
  return saveWeeklyTrainingGoal(db, userId, body.today, body.days);
});
