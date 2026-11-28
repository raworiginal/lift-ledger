<script setup lang="ts">
import type { WorkoutSummary } from "~~/shared/types/workouts";
import { formatWorkoutDate } from "~/utils/workout-dates";

defineProps<{
  items: WorkoutSummary[];
  hasMore: boolean;
  loading: boolean;
}>();

const emit = defineEmits<{
  loadMore: [];
  open: [id: string];
}>();
</script>

<template>
  <div class="space-y-4">
    <p v-if="!loading && items.length === 0" class="text-muted">
      No completed workouts yet. Finished workouts will show up here.
    </p>

    <div v-else class="ledger-table-frame">
      <div
        class="ledger-history-grid ledger-column-heading gap-x-4 gap-y-1 px-3 py-2"
      >
        <span class="ledger-history-date">Date</span>
        <span class="ledger-history-workout">Workout</span>
        <span class="ledger-history-count">Sets</span>
      </div>
      <ul class="divide-y divide-muted">
        <li v-for="workout in items" :key="workout.id">
          <button
            type="button"
            class="ledger-history-grid min-h-16 w-full items-center gap-x-4 gap-y-1 px-3 py-3 text-left transition-colors hover:bg-muted/60"
            @click="emit('open', workout.id)"
          >
            <span class="ledger-history-date text-sm tabular-nums text-muted">
              {{ formatWorkoutDate(workout.workoutDate) }}
            </span>
            <span class="ledger-history-workout font-semibold text-highlighted">
              {{ workout.focus }}
            </span>
            <span class="ledger-history-count text-sm text-muted tabular-nums">
              {{ workout.setCount }}
              {{ workout.setCount === 1 ? "set" : "sets" }}
            </span>
          </button>
        </li>
      </ul>
    </div>

    <div v-if="hasMore" class="flex justify-center">
      <UButton
        color="neutral"
        variant="outline"
        :loading="loading"
        :disabled="loading"
        @click="emit('loadMore')"
      >
        Load more
      </UButton>
    </div>
  </div>
</template>
