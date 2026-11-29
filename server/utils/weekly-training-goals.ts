import { asc, eq } from "drizzle-orm";
import type { db as hubDb } from "@nuxthub/db";
import { effectiveWeekForGoalChange } from "../../shared/activity/consistency";
import type { WeeklyTrainingGoal } from "../../shared/types/workouts";
import { weeklyTrainingGoals } from "../db/schema/weekly-training-goals";

export type WeeklyTrainingGoalDb = typeof hubDb;

export async function listWeeklyTrainingGoals(
  db: WeeklyTrainingGoalDb,
  userId: string,
): Promise<WeeklyTrainingGoal[]> {
  return db
    .select({
      effectiveWeek: weeklyTrainingGoals.effectiveWeek,
      days: weeklyTrainingGoals.days,
    })
    .from(weeklyTrainingGoals)
    .where(eq(weeklyTrainingGoals.userId, userId))
    .orderBy(asc(weeklyTrainingGoals.effectiveWeek));
}

export async function saveWeeklyTrainingGoal(
  db: WeeklyTrainingGoalDb,
  userId: string,
  today: string,
  days: number,
): Promise<WeeklyTrainingGoal> {
  const [existingGoal] = await db
    .select({ effectiveWeek: weeklyTrainingGoals.effectiveWeek })
    .from(weeklyTrainingGoals)
    .where(eq(weeklyTrainingGoals.userId, userId))
    .limit(1);
  const hasGoalHistory = existingGoal !== undefined;
  const effectiveWeek = effectiveWeekForGoalChange(today, hasGoalHistory);
  const [saved] = await db
    .insert(weeklyTrainingGoals)
    .values({
      userId,
      effectiveWeek,
      days,
      updatedAt: new Date(),
    })
    .onConflictDoUpdate({
      target: [weeklyTrainingGoals.userId, weeklyTrainingGoals.effectiveWeek],
      set: { days, updatedAt: new Date() },
    })
    .returning({
      effectiveWeek: weeklyTrainingGoals.effectiveWeek,
      days: weeklyTrainingGoals.days,
    });

  if (!saved) throw new Error("Weekly training goal was not saved.");
  return saved;
}
