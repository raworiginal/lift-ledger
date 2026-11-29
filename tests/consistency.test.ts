import assert from "node:assert/strict";
import test from "node:test";
import {
  buildWeeklyConsistency,
  consistencyWindow,
  effectiveWeekForGoalChange,
} from "../shared/activity/consistency";
import { weeklyTrainingGoalSchema } from "../shared/validation/workouts";

test("the consistency window covers six complete weeks and the current week", () => {
  assert.deepEqual(consistencyWindow("2026-11-29"), {
    start: "2026-10-12",
    end: "2026-11-29",
  });
});

test("weekly bars count distinct trained dates and retain each week's goal", () => {
  const result = buildWeeklyConsistency(
    "2026-11-29",
    [
      "2026-10-27",
      "2026-10-27",
      "2026-11-02",
      "2026-11-03",
      "2026-11-04",
      "2026-11-09",
      "2026-11-16",
      "2026-11-17",
      "2026-11-23",
    ],
    [
      { effectiveWeek: "2026-11-02", days: 3 },
      { effectiveWeek: "2026-11-16", days: 4 },
    ],
  );

  assert.equal(result.weeks.length, 7);
  assert.equal(result.weeks[0]?.weekStart, "2026-10-12");
  assert.equal(result.weeks.at(-1)?.weekStart, "2026-11-23");
  assert.equal(result.weeks.at(-1)?.current, true);
  assert.equal(result.currentGoal, 4);
  assert.equal(result.currentTrainingDays, 1);
  assert.deepEqual(
    result.weeks
      .filter((week) => week.goal !== null)
      .map(({ weekStart, trainingDays, goal, met }) => ({
        weekStart,
        trainingDays,
        goal,
        met,
      })),
    [
      {
        weekStart: "2026-11-02",
        trainingDays: 3,
        goal: 3,
        met: true,
      },
      {
        weekStart: "2026-11-09",
        trainingDays: 1,
        goal: 3,
        met: false,
      },
      {
        weekStart: "2026-11-16",
        trainingDays: 2,
        goal: 4,
        met: false,
      },
      {
        weekStart: "2026-11-23",
        trainingDays: 1,
        goal: 4,
        met: null,
      },
    ],
  );
  assert.equal(result.trackedCompletedWeeks, 3);
  assert.equal(result.completedWeeksMet, 1);
});

test("untracked weeks do not count against a newly set goal", () => {
  const result = buildWeeklyConsistency(
    "2026-11-29",
    ["2026-11-20"],
    [{ effectiveWeek: "2026-11-23", days: 3 }],
  );

  assert.equal(result.trackedCompletedWeeks, 0);
  assert.equal(result.completedWeeksMet, 0);
  assert.equal(result.weeks.at(-2)?.goal, null);
  assert.equal(result.weeks.at(-1)?.goal, 3);
});

test("workout markers retain individual workouts while active days stay unique", () => {
  const result = buildWeeklyConsistency(
    "2026-11-29",
    ["2026-11-27"],
    [],
    [
      {
        id: "workout-a",
        workoutDate: "2026-11-27",
        focus: "Push",
        unit: "lb",
        status: "completed",
        completedAt: "2026-11-27T10:00:00.000Z",
        setCount: 8,
      },
      {
        id: "workout-b",
        workoutDate: "2026-11-27",
        focus: "Accessory",
        unit: "lb",
        status: "completed",
        completedAt: "2026-11-27T15:00:00.000Z",
        setCount: 4,
      },
    ],
  );

  const currentWeek = result.weeks.at(-1);
  assert.equal(currentWeek?.trainingDays, 1);
  assert.deepEqual(
    currentWeek?.days[0]?.workouts.map((workout) => workout.id),
    ["workout-a", "workout-b"],
  );
});

test("initial goals apply immediately and later edits start next Monday", () => {
  assert.equal(effectiveWeekForGoalChange("2026-11-29", false), "2026-11-23");
  assert.equal(effectiveWeekForGoalChange("2026-11-29", true), "2026-11-30");
});

test("weekly training goals accept 1 through 7 days and real dates", () => {
  assert.equal(
    weeklyTrainingGoalSchema.safeParse({ today: "2026-11-29", days: 1 })
      .success,
    true,
  );
  assert.equal(
    weeklyTrainingGoalSchema.safeParse({ today: "2026-11-29", days: 7 })
      .success,
    true,
  );
  assert.equal(
    weeklyTrainingGoalSchema.safeParse({ today: "2026-11-29", days: 0 })
      .success,
    false,
  );
  assert.equal(
    weeklyTrainingGoalSchema.safeParse({ today: "2026-11-29", days: 8 })
      .success,
    false,
  );
  assert.equal(
    weeklyTrainingGoalSchema.safeParse({ today: "2026-02-30", days: 3 })
      .success,
    false,
  );
});
