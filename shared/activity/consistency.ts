import type { WeeklyTrainingGoal, WorkoutSummary } from "../types/workouts";
import { addDays, mondayOf } from "./heatmap";

export const CONSISTENCY_WEEKS = 7;
export const WEEKLY_GOAL_MIN = 1;
export const WEEKLY_GOAL_MAX = 7;

export interface ConsistencyWeek {
  weekStart: string;
  label: string;
  trainingDays: number;
  days: Array<{ date: string; workouts: WorkoutSummary[] }>;
  goal: number | null;
  current: boolean;
  met: boolean | null;
}

export interface WeeklyConsistency {
  weeks: ConsistencyWeek[];
  currentGoal: number | null;
  currentTrainingDays: number;
  trackedCompletedWeeks: number;
  completedWeeksMet: number;
}

export function consistencyWindow(today: string): {
  start: string;
  end: string;
} {
  const currentWeekStart = mondayOf(today);
  return {
    start: addDays(currentWeekStart, -7 * (CONSISTENCY_WEEKS - 1)),
    end: addDays(currentWeekStart, 6),
  };
}

function goalForWeek(
  weekStart: string,
  goals: readonly WeeklyTrainingGoal[],
): number | null {
  let goal: number | null = null;
  for (const item of goals) {
    if (item.effectiveWeek > weekStart) break;
    goal = item.days;
  }
  return goal;
}

function shortWeekLabel(weekStart: string): string {
  const [year = 0, month = 1, day = 1] = weekStart.split("-").map(Number);
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  }).format(new Date(Date.UTC(year, month - 1, day)));
}

export function buildWeeklyConsistency(
  today: string,
  activeDates: Iterable<string>,
  goalHistory: readonly WeeklyTrainingGoal[],
  workouts: readonly WorkoutSummary[] = [],
): WeeklyConsistency {
  const currentWeekStart = mondayOf(today);
  const trainedDates = new Set(activeDates);
  const sortedGoals = [...goalHistory].sort((a, b) =>
    a.effectiveWeek.localeCompare(b.effectiveWeek),
  );
  const weeks: ConsistencyWeek[] = [];

  for (let offset = CONSISTENCY_WEEKS - 1; offset >= 0; offset -= 1) {
    const weekStart = addDays(currentWeekStart, -offset * 7);
    const weekEnd = addDays(weekStart, 6);
    const days: ConsistencyWeek["days"] = [];
    for (
      let date = weekStart;
      date <= weekEnd && date <= today;
      date = addDays(date, 1)
    ) {
      if (!trainedDates.has(date)) continue;
      days.push({
        date,
        workouts: workouts.filter((workout) => workout.workoutDate === date),
      });
    }

    const current = weekStart === currentWeekStart;
    const goal = goalForWeek(weekStart, sortedGoals);
    weeks.push({
      weekStart,
      label: shortWeekLabel(weekStart),
      trainingDays: days.length,
      days,
      goal,
      current,
      met: current || goal === null ? null : days.length >= goal,
    });
  }

  const current = weeks.at(-1);
  const completed = weeks.filter((week) => !week.current && week.goal !== null);

  return {
    weeks,
    currentGoal: current?.goal ?? null,
    currentTrainingDays: current?.trainingDays ?? 0,
    trackedCompletedWeeks: completed.length,
    completedWeeksMet: completed.filter((week) => week.met).length,
  };
}

export function effectiveWeekForGoalChange(
  today: string,
  hasGoalHistory: boolean,
): string {
  const currentWeekStart = mondayOf(today);
  return hasGoalHistory ? addDays(currentWeekStart, 7) : currentWeekStart;
}
