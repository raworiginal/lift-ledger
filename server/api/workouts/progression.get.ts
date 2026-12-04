import { db } from "@nuxthub/db";
import { progressionWindow } from "../../../shared/progression/progression";
import { progressionQuerySchema } from "../../../shared/validation/workouts";
import { getTrainingPreferences } from "../../utils/preferences";
import { buildProgressionItems } from "../../utils/progression";
import {
  authorizeWorkoutRequest,
  parseRequest,
  withWorkoutErrors,
} from "../../utils/workout-http";
import {
  listProgressionFocuses,
  listRecentExerciseSessions,
} from "../../utils/workout-reporting";

export default defineEventHandler(async (event) => {
  const userId = await authorizeWorkoutRequest(event);
  const query = parseRequest(progressionQuerySchema, getQuery(event));
  const window = progressionWindow(query.today);
  return withWorkoutErrors(async () => {
    const [preferences, rows, focuses] = await Promise.all([
      getTrainingPreferences(db, userId),
      listRecentExerciseSessions(db, userId, window, query.focus),
      query.focus ? [] : listProgressionFocuses(db, userId, window),
    ]);
    return {
      preferences,
      items: buildProgressionItems(rows, preferences, window, 30),
      focuses,
    };
  });
});
