import { computed, shallowRef } from "vue";
import { buildWeeklyConsistency } from "~~/shared/activity/consistency";
import type { WorkoutActivity } from "~~/shared/types/workouts";
import { localDateString } from "~/utils/workout-dates";
import type { AsyncStatus } from "./useCurrentDraft";

export function useActivity() {
  const today = shallowRef("");
  const activeDates = shallowRef<string[]>([]);
  const weeklyGoals = shallowRef<WorkoutActivity["weeklyGoals"]>([]);
  const workouts = shallowRef<WorkoutActivity["workouts"]>([]);
  const status = shallowRef<AsyncStatus>("idle");
  const saveStatus = shallowRef<AsyncStatus>("idle");
  const saveError = shallowRef<string | null>(null);

  const consistency = computed(() =>
    today.value
      ? buildWeeklyConsistency(
          today.value,
          activeDates.value,
          weeklyGoals.value,
          workouts.value,
        )
      : null,
  );

  async function refresh() {
    today.value = localDateString();
    status.value = "pending";
    try {
      const activity = await $fetch<WorkoutActivity>("/api/workouts/activity", {
        query: { today: today.value },
      });
      activeDates.value = activity.activeDates;
      weeklyGoals.value = activity.weeklyGoals;
      workouts.value = activity.workouts;
      status.value = "success";
    } catch {
      status.value = "error";
    }
  }

  async function saveGoal(days: number): Promise<boolean> {
    saveStatus.value = "pending";
    saveError.value = null;
    try {
      await $fetch("/api/preferences/weekly-goal", {
        method: "PUT",
        body: { today: today.value || localDateString(), days },
      });
      await refresh();
      saveStatus.value = "success";
      return true;
    } catch {
      saveError.value = "Could not save your weekly goal. Please try again.";
      saveStatus.value = "error";
      return false;
    }
  }

  return { consistency, status, saveStatus, saveError, refresh, saveGoal };
}
