<script setup lang="ts">
import { computed, shallowRef, watch } from "vue";
import type { WeeklyConsistency } from "~~/shared/activity/consistency";
import type { WorkoutSummary } from "~~/shared/types/workouts";
import { formatWorkoutDate } from "~/utils/workout-dates";

const props = defineProps<{
  consistency: WeeklyConsistency | null;
  saving: boolean;
  error: string | null;
}>();

const emit = defineEmits<{
  saveGoal: [days: number];
}>();

const editorOpen = shallowRef(false);
const selectedGoal = shallowRef(3);

watch(
  () => props.consistency?.currentGoal,
  (goal) => {
    if (goal !== null && goal !== undefined) selectedGoal.value = goal;
  },
  { immediate: true },
);

const goalOptions = Array.from({ length: 7 }, (_, index) => index + 1);
const chartLabel = computed(() => {
  const weeks = props.consistency?.weeks ?? [];
  return weeks
    .map((week) => {
      const label = week.current ? "This week" : week.label;
      return `${label}: ${week.trainingDays} training days${
        week.goal === null ? "" : `, goal ${week.goal}`
      }`;
    })
    .join(". ");
});

const currentStatus = computed(() => {
  const consistency = props.consistency;
  if (!consistency) return "";
  if (consistency.currentGoal === null) {
    return "Set a weekly goal to track how often you reach it.";
  }
  const remaining = Math.max(
    0,
    consistency.currentGoal - consistency.currentTrainingDays,
  );
  if (remaining === 0) return "Weekly goal reached.";
  return `${remaining} more ${
    remaining === 1 ? "training day" : "training days"
  } to reach your goal.`;
});

function submitGoal() {
  emit("saveGoal", selectedGoal.value);
}

function workoutSummary(workout: WorkoutSummary): string {
  const sets = `${workout.setCount} ${workout.setCount === 1 ? "set" : "sets"}`;
  return `${formatWorkoutDate(workout.workoutDate)} · ${workout.focus} · ${sets}`;
}

function tooltipPosition(index: number, count: number) {
  if (index === 0) {
    return { left: "0", right: "auto", transform: "none" };
  }
  if (index === count - 1) {
    return { left: "auto", right: "0", transform: "none" };
  }
  return { left: "50%", right: "auto", transform: "translateX(-50%)" };
}
</script>

<template>
  <UCard class="border border-default shadow-none">
    <div class="space-y-5">
      <header class="flex flex-wrap items-start justify-between gap-3">
        <div class="space-y-1">
          <h2 class="ledger-heading text-xl font-semibold text-highlighted">
            Weekly consistency
          </h2>
          <p class="text-sm text-muted">
            Training days each week · segments open workouts · red tick is your
            goal
          </p>
        </div>
        <UButton
          size="sm"
          color="neutral"
          variant="outline"
          :aria-expanded="editorOpen"
          @click="editorOpen = !editorOpen"
        >
          {{
            !consistency || consistency.currentGoal === null
              ? "Set goal"
              : "Edit goal"
          }}
        </UButton>
      </header>

      <template v-if="consistency">
        <div class="flex flex-wrap items-end justify-between gap-x-4 gap-y-1">
          <div>
            <p class="text-2xl font-semibold text-highlighted">
              <template v-if="consistency.currentGoal !== null">
                {{ consistency.currentTrainingDays }} of
                {{ consistency.currentGoal }} days
              </template>
              <template v-else>
                {{ consistency.currentTrainingDays }}
                {{ consistency.currentTrainingDays === 1 ? "day" : "days" }}
                trained this week
              </template>
            </p>
            <p class="text-sm text-muted">{{ currentStatus }}</p>
          </div>
          <span
            v-if="consistency.currentGoal !== null"
            class="rounded-full bg-elevated px-2.5 py-1 text-xs font-medium text-muted"
          >
            {{
              consistency.currentTrainingDays >= consistency.currentGoal
                ? "Goal met"
                : "In progress"
            }}
          </span>
        </div>

        <figure class="space-y-3">
          <div class="relative grid h-44 grid-cols-7 gap-2 sm:gap-4">
            <span class="sr-only">{{ chartLabel }}</span>
            <div
              v-for="guide in [25, 50, 75, 100]"
              :key="guide"
              class="pointer-events-none absolute right-0 left-0 border-t border-muted"
              :style="{ bottom: `${guide}%` }"
              aria-hidden="true"
            />
            <div
              v-for="(week, weekIndex) in consistency.weeks"
              :key="week.weekStart"
              role="group"
              :aria-label="`${week.current ? 'This week' : week.label}: ${week.trainingDays} training ${
                week.trainingDays === 1 ? 'day' : 'days'
              }${week.goal === null ? '' : ` · goal ${week.goal}`}`"
              class="relative flex min-w-0 flex-col justify-end"
              :title="`${week.current ? 'This week' : week.label}: ${week.trainingDays} training ${
                week.trainingDays === 1 ? 'day' : 'days'
              }${week.goal === null ? '' : ` · goal ${week.goal}`}`"
            >
              <div class="relative z-10 flex h-full items-end justify-center">
                <div
                  class="flex h-full w-5/6 max-w-8 flex-col-reverse justify-start"
                >
                  <div
                    v-for="(day, dayIndex) in week.days"
                    :key="day.date"
                    class="training-day-segment flex w-full shrink-0 justify-center gap-px border-t border-default/60 bg-elevated"
                    :style="{ height: `${100 / 7}%` }"
                  >
                    <NuxtLink
                      v-for="workout in day.workouts"
                      :key="workout.id"
                      :to="`/app/workouts/${workout.id}`"
                      :aria-label="workoutSummary(workout)"
                      :title="workoutSummary(workout)"
                      class="group relative z-10 h-full min-w-6 flex-1 hover:brightness-90 focus-visible:z-30 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-primary"
                      :class="[
                        week.current ? 'bg-primary' : 'bg-primary/65',
                        dayIndex === week.days.length - 1 ? 'rounded-t-sm' : '',
                      ]"
                    >
                      <span
                        class="pointer-events-none absolute bottom-full z-30 mb-2 hidden w-40 rounded-md border border-default bg-default p-2 text-left text-xs text-default shadow-lg group-hover:block group-focus-visible:block"
                        :style="
                          tooltipPosition(weekIndex, consistency.weeks.length)
                        "
                        aria-hidden="true"
                      >
                        <span class="block font-semibold text-highlighted">
                          {{ workout.focus }}
                        </span>
                        <span class="block">
                          {{ formatWorkoutDate(workout.workoutDate) }} ·
                          {{ workout.setCount }}
                          {{ workout.setCount === 1 ? "set" : "sets" }}
                        </span>
                      </span>
                    </NuxtLink>
                  </div>
                </div>
                <div
                  v-if="week.goal !== null"
                  class="pointer-events-none absolute z-20 h-0.5 w-full bg-error"
                  :style="{ bottom: `${(week.goal / 7) * 100}%` }"
                  aria-hidden="true"
                />
              </div>
            </div>
          </div>
          <figcaption
            class="grid grid-cols-7 gap-2 text-center text-[11px] text-muted sm:gap-4 sm:text-xs"
          >
            <span
              v-for="week in consistency.weeks"
              :key="week.weekStart"
              :class="week.current ? 'font-semibold text-highlighted' : ''"
            >
              {{ week.current ? "This week" : week.label }}
            </span>
          </figcaption>
        </figure>

        <div
          class="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-muted"
        >
          <span class="inline-flex items-center gap-2">
            <span class="size-2.5 rounded-sm bg-primary" aria-hidden="true" />
            Training days
          </span>
          <span class="inline-flex items-center gap-2">
            <span class="h-0.5 w-4 bg-error" aria-hidden="true" />
            Weekly goal
          </span>
          <span
            v-if="consistency.trackedCompletedWeeks > 0"
            class="font-medium text-default"
          >
            Goal met in {{ consistency.completedWeeksMet }} of
            {{ consistency.trackedCompletedWeeks }} goal-tracked
            {{ consistency.trackedCompletedWeeks === 1 ? "week" : "weeks" }}
          </span>
          <span v-else>
            Goal history starts
            {{
              consistency.currentGoal === null
                ? "when you set a goal"
                : "this week"
            }}.
          </span>
        </div>

        <form
          v-if="editorOpen"
          class="flex flex-wrap items-end gap-3 border-t border-muted pt-4"
          @submit.prevent="submitGoal"
        >
          <label class="grid gap-1 text-sm font-medium text-default">
            Training days per week
            <select
              v-model.number="selectedGoal"
              class="min-h-10 rounded-md border border-default bg-default px-3 text-default"
            >
              <option v-for="days in goalOptions" :key="days" :value="days">
                {{ days }} {{ days === 1 ? "day" : "days" }}
              </option>
            </select>
          </label>
          <UButton type="submit" :loading="saving" :disabled="saving">
            Save goal
          </UButton>
          <p class="basis-full text-xs text-muted">
            <template v-if="consistency.currentGoal === null">
              Your first goal starts this week.
            </template>
            <template v-else>
              Changes apply next Monday; previous weeks keep their goal.
            </template>
          </p>
          <p v-if="error" class="basis-full text-sm text-error" role="alert">
            {{ error }}
          </p>
        </form>
      </template>

      <p v-else class="text-sm text-muted" role="status">
        Loading your training rhythm…
      </p>
    </div>
  </UCard>
</template>
