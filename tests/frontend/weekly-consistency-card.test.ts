import { describe, expect, it } from "vitest";
import { mountSuspended } from "@nuxt/test-utils/runtime";
import WeeklyConsistencyCard from "~/components/workouts/presentational/WeeklyConsistencyCard.vue";
import { formatWorkoutDate } from "~/utils/workout-dates";
import type { WeeklyConsistency } from "~~/shared/activity/consistency";

const consistency: WeeklyConsistency = {
  weeks: [
    {
      weekStart: "2026-10-12",
      label: "Oct 12",
      trainingDays: 2,
      days: [],
      goal: 3,
      current: false,
      met: false,
    },
    {
      weekStart: "2026-10-19",
      label: "Oct 19",
      trainingDays: 3,
      days: [],
      goal: 3,
      current: false,
      met: true,
    },
    {
      weekStart: "2026-10-26",
      label: "Oct 26",
      trainingDays: 3,
      days: [],
      goal: 3,
      current: false,
      met: true,
    },
    {
      weekStart: "2026-11-02",
      label: "Nov 2",
      trainingDays: 1,
      days: [],
      goal: 3,
      current: false,
      met: false,
    },
    {
      weekStart: "2026-11-09",
      label: "Nov 9",
      trainingDays: 3,
      days: [],
      goal: 3,
      current: false,
      met: true,
    },
    {
      weekStart: "2026-11-16",
      label: "Nov 16",
      trainingDays: 2,
      days: [],
      goal: 3,
      current: false,
      met: false,
    },
    {
      weekStart: "2026-11-23",
      label: "Nov 23",
      trainingDays: 2,
      days: [
        {
          date: "2026-11-24",
          workouts: [
            {
              id: "workout-current",
              workoutDate: "2026-11-24",
              focus: "Push",
              unit: "lb",
              status: "completed",
              completedAt: "2026-11-24T17:30:00.000Z",
              setCount: 8,
            },
            {
              id: "workout-same-day",
              workoutDate: "2026-11-24",
              focus: "Arms",
              unit: "lb",
              status: "completed",
              completedAt: "2026-11-24T19:30:00.000Z",
              setCount: 4,
            },
          ],
        },
        {
          date: "2026-11-26",
          workouts: [
            {
              id: "workout-another-day",
              workoutDate: "2026-11-26",
              focus: "Legs",
              unit: "lb",
              status: "completed",
              completedAt: "2026-11-26T17:30:00.000Z",
              setCount: 6,
            },
          ],
        },
      ],
      goal: 3,
      current: true,
      met: null,
    },
  ],
  currentGoal: 3,
  currentTrainingDays: 2,
  trackedCompletedWeeks: 6,
  completedWeeksMet: 3,
};

describe("WeeklyConsistencyCard", () => {
  it("shows the current week, goal progress, chart and completion summary", async () => {
    const wrapper = await mountSuspended(WeeklyConsistencyCard, {
      props: { consistency, saving: false, error: null },
    });

    expect(wrapper.text()).toContain("2 of 3 days");
    expect(wrapper.text()).toContain("1 more training day to reach your goal.");
    expect(wrapper.text()).toContain("This week");
    expect(wrapper.text()).toContain("Goal met in 3 of 6 goal-tracked weeks");
    expect(wrapper.find(".sr-only").text()).toContain(
      "This week: 2 training days, goal 3",
    );
  });

  it("submits a selected target when editing the goal", async () => {
    const wrapper = await mountSuspended(WeeklyConsistencyCard, {
      props: { consistency, saving: false, error: null },
    });

    await wrapper.get("button").trigger("click");
    await wrapper.get("select").setValue("4");
    await wrapper.get("form").trigger("submit");

    expect(wrapper.emitted("saveGoal")).toEqual([[4]]);
  });

  it("renders workout links as day segments with summaries on focus", async () => {
    const wrapper = await mountSuspended(WeeklyConsistencyCard, {
      props: { consistency, saving: false, error: null },
    });
    const link = wrapper.get('a[href="/app/workouts/workout-current"]');
    const daySegments = wrapper.findAll(".training-day-segment");

    expect(link.attributes("aria-label")).toContain("Push");
    expect(link.attributes("aria-label")).toContain("8 sets");
    expect(link.attributes("title")).toContain(formatWorkoutDate("2026-11-24"));
    expect(link.find('[aria-hidden="true"]').exists()).toBe(true);
    expect(daySegments).toHaveLength(2);
    expect(daySegments[0]?.findAll("a")).toHaveLength(2);
    expect(daySegments[1]?.findAll("a")).toHaveLength(1);
  });
});
