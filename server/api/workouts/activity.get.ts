import { db } from "@nuxthub/db";
import { consistencyWindow } from "../../../shared/activity/consistency";
import { activityQuerySchema } from "../../../shared/validation/workouts";
import {
  authorizeWorkoutRequest,
  parseRequest,
  withWorkoutErrors,
} from "../../utils/workout-http";
import { listWeeklyTrainingGoals } from "../../utils/weekly-training-goals";
import {
  listActiveDays,
  listCompletedWorkoutsInWindow,
} from "../../utils/workout-reporting";

export default defineEventHandler(async (event) => {
  const userId = await authorizeWorkoutRequest(event);
  const query = parseRequest(activityQuerySchema, getQuery(event));
  return withWorkoutErrors(async () => {
    const window = consistencyWindow(query.today);
    const [activity, workouts, weeklyGoals] = await Promise.all([
      listActiveDays(db, userId, window),
      listCompletedWorkoutsInWindow(db, userId, window),
      listWeeklyTrainingGoals(db, userId),
    ]);
    return { ...activity, weeklyGoals, workouts };
  });
});
