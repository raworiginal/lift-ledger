<script setup lang="ts">
import ProgressionCard from "~/components/workouts/presentational/ProgressionCard.vue";
import StartWorkoutModal from "~/components/workouts/presentational/StartWorkoutModal.vue";
import WeeklyConsistencyCard from "~/components/workouts/presentational/WeeklyConsistencyCard.vue";
import { useActivity } from "~/composables/workouts/useActivity";
import { useCurrentDraft } from "~/composables/workouts/useCurrentDraft";
import { useProgression } from "~/composables/workouts/useProgression";
import { useRoutines } from "~/composables/workouts/useRoutines";
import { formatWorkoutDate, localDateString } from "~/utils/workout-dates";
import { readApiError } from "~/utils/workout-errors";
import type { ExerciseProgression } from "~~/shared/types/workouts";
import type { AsyncStatus } from "~/composables/workouts/useCurrentDraft";

const { user } = useUserSession();

const { draft, status: draftStatus, start } = useCurrentDraft();
const {
  consistency,
  status: activityStatus,
  saveStatus: activitySaveStatus,
  saveError: activitySaveError,
  saveGoal,
  refresh: refreshActivity,
} = useActivity();
const {
  preferences,
  items: progressionItems,
  status: progressionStatus,
  refresh: refreshProgression,
} = useProgression();
const { items: routines, refresh: refreshRoutines } = useRoutines();
const progressionTab = ref("recent");
const routineProgression = shallowRef<Record<string, ExerciseProgression[]>>(
  {},
);
const routineProgressionStatus = shallowRef<Record<string, AsyncStatus>>({});
const routineProgressionRequests = new Map<string, AbortController>();
const startOpen = ref(false);
const startPending = ref(false);
const startError = ref<string | undefined>();
const today = ref("");

onMounted(() => {
  today.value = localDateString();
  refreshProgression();
  refreshActivity();
  refreshRoutines();
});

async function startWorkout(values: {
  date: string;
  focus: string;
  unit: "kg" | "lb";
  routineId?: string;
}) {
  startPending.value = true;
  startError.value = undefined;
  try {
    const workout = await start(values);
    startOpen.value = false;
    await navigateTo(`/app/workouts/${workout.id}`);
  } catch (error) {
    startError.value = readApiError(
      error,
      "Could not start the workout. Your values are still here.",
    ).message;
  } finally {
    startPending.value = false;
  }
}

const displayedProgressionItems = computed(() =>
  progressionTab.value === "recent"
    ? progressionItems.value
    : (routineProgression.value[progressionTab.value] ?? []),
);
const displayedProgressionStatus = computed<AsyncStatus>(() =>
  progressionTab.value === "recent"
    ? progressionStatus.value
    : (routineProgressionStatus.value[progressionTab.value] ?? "idle"),
);

watch(progressionTab, (routineId) => {
  if (routineId === "recent" || routineProgression.value[routineId]) return;
  const controller = new AbortController();
  routineProgressionRequests.get(routineId)?.abort();
  routineProgressionRequests.set(routineId, controller);
  routineProgressionStatus.value = {
    ...routineProgressionStatus.value,
    [routineId]: "pending",
  };
  requestRoutineProgression(routineId, controller);
});

async function requestRoutineProgression(
  routineId: string,
  controller: AbortController,
) {
  try {
    const result = await $fetch<{ items: ExerciseProgression[] }>(
      "/api/workouts/progression",
      {
        query: { today: localDateString(), routineId },
        signal: controller.signal,
      },
    );
    if (controller.signal.aborted) return;
    routineProgression.value = {
      ...routineProgression.value,
      [routineId]: result.items,
    };
    routineProgressionStatus.value = {
      ...routineProgressionStatus.value,
      [routineId]: "success",
    };
  } catch {
    if (controller.signal.aborted) return;
    routineProgressionStatus.value = {
      ...routineProgressionStatus.value,
      [routineId]: "error",
    };
  } finally {
    if (routineProgressionRequests.get(routineId) === controller) {
      routineProgressionRequests.delete(routineId);
    }
  }
}

function retrySelectedProgression() {
  if (progressionTab.value === "recent") {
    void refreshProgression();
    return;
  }
  const controller = new AbortController();
  routineProgressionRequests.set(progressionTab.value, controller);
  routineProgressionStatus.value = {
    ...routineProgressionStatus.value,
    [progressionTab.value]: "pending",
  };
  void requestRoutineProgression(progressionTab.value, controller);
}

onScopeDispose(() => {
  for (const controller of routineProgressionRequests.values()) {
    controller.abort();
  }
  routineProgressionRequests.clear();
});

async function updateWeeklyGoal(days: number) {
  await saveGoal(days);
}

const shortcuts = computed(() => [
  {
    title: "Workout history",
    description: "Review completed workouts and correct past sessions.",
    icon: "i-lucide-history",
    to: "/app/workouts",
  },
  {
    title: "Exercise catalog",
    description:
      "Browse exercises, filter by training targets, and find alternatives.",
    icon: "i-lucide-dumbbell",
    to: "/app/exercises",
  },
]);
</script>

<template>
  <UContainer class="py-10 sm:py-14">
    <div class="space-y-8">
      <header class="space-y-2 border-b border-muted pb-6">
        <p
          class="ledger-accent-red text-xs font-semibold tracking-[0.16em] uppercase"
        >
          Your training record
        </p>
        <h1
          class="ledger-heading ledger-ruled-heading text-3xl font-semibold text-highlighted"
        >
          Welcome back, {{ user?.name || "there" }}
        </h1>
        <p class="max-w-2xl text-muted">
          Your account is ready. Choose a shortcut below to get started.
        </p>
      </header>

      <UCard class="border border-default shadow-none">
        <div class="flex flex-wrap items-center justify-between gap-4">
          <div class="space-y-1">
            <h2 class="ledger-heading text-xl font-semibold text-highlighted">
              {{ draft ? "Workout in progress" : "Log a workout" }}
            </h2>
            <p class="text-sm text-muted">
              <template v-if="draft">
                {{ draft.focus }} · {{ formatWorkoutDate(draft.workoutDate) }}
              </template>
              <template v-else>
                Start a session and log your sets as you go.
              </template>
            </p>
          </div>
          <UButton
            v-if="draft"
            :to="`/app/workouts/${draft.id}`"
            icon="i-lucide-play"
          >
            Resume workout
          </UButton>
          <UButton
            v-else
            icon="i-lucide-plus"
            :disabled="draftStatus === 'pending'"
            @click="startOpen = true"
          >
            Start workout
          </UButton>
        </div>
      </UCard>

      <ProgressionCard
        :items="displayedProgressionItems"
        :preferences="preferences"
        :status="displayedProgressionStatus"
        :routines="routines"
        :active-tab="progressionTab"
        @update:active-tab="progressionTab = $event"
        @retry="retrySelectedProgression"
      />

      <div class="space-y-2">
        <p
          v-if="activityStatus === 'error'"
          class="text-sm text-error"
          role="alert"
        >
          Could not load your training rhythm.
          <button
            type="button"
            class="font-semibold underline underline-offset-2"
            @click="refreshActivity()"
          >
            Try again
          </button>
        </p>
        <WeeklyConsistencyCard
          v-else
          :consistency="activityStatus === 'success' ? consistency : null"
          :saving="activitySaveStatus === 'pending'"
          :error="activitySaveError"
          @save-goal="updateWeeklyGoal"
        />
      </div>

      <StartWorkoutModal
        :open="startOpen"
        :default-date="today"
        :today="today"
        :pending="startPending"
        :error="startError"
        :default-unit="preferences?.unit ?? 'lb'"
        :routines="routines"
        @update:open="startOpen = $event"
        @submit="startWorkout"
      />

      <div class="grid gap-4 border-t border-muted pt-6 sm:grid-cols-2">
        <UPageCard
          v-for="shortcut in shortcuts"
          :key="shortcut.to"
          :title="shortcut.title"
          :description="shortcut.description"
          :icon="shortcut.icon"
          :to="shortcut.to"
          class="h-full"
        />
      </div>
    </div>
  </UContainer>
</template>
