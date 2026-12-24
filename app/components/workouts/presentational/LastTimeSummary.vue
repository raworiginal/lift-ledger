<script setup lang="ts">
import type { NextSetSuggestion } from "~~/shared/progression/progression";
import type {
  RelatedLift,
  WorkoutSet,
  WorkoutUnit,
} from "~~/shared/types/workouts";
import { formatSetWeight } from "~/utils/format-weight";
import { formatWorkoutDate } from "~/utils/workout-dates";

defineProps<{
  sets: WorkoutSet[];
  unit: WorkoutUnit;
  assisted?: boolean;
  suggestion?: NextSetSuggestion | null;
  relatedLift?: RelatedLift | null;
}>();
</script>

<template>
  <div class="space-y-3 text-sm">
    <div v-if="sets.length" class="ledger-reference space-y-1 border-l-2 pl-3">
      <p class="ledger-accent-yellow font-medium">Last time</p>
      <ul class="flex flex-wrap gap-x-4 gap-y-1 tabular-nums text-highlighted">
        <li v-for="set in sets" :key="set.id">
          {{ formatSetWeight(set.weight, unit, assisted ?? false) }} ×
          {{ set.reps }}
        </li>
      </ul>
      <p v-if="suggestion" class="text-highlighted">
        <span class="font-medium"
          >Set {{ suggestion.setNumber }} — try for:</span
        >
        {{ formatSetWeight(suggestion.weight, unit, assisted ?? false) }} ×
        {{ suggestion.reps }}
      </p>
    </div>
    <div v-if="relatedLift" class="ledger-reference space-y-1 border-l-2 pl-3">
      <p class="ledger-accent-yellow font-medium">
        Recent related lift:
        <span class="text-highlighted">{{ relatedLift.exerciseName }}</span>
        <span class="font-normal text-muted">
          · {{ formatWorkoutDate(relatedLift.workoutDate) }}
        </span>
      </p>
      <ul class="flex flex-wrap gap-x-4 gap-y-1 tabular-nums text-highlighted">
        <li v-for="set in relatedLift.sets" :key="set.id">
          {{
            formatSetWeight(set.weight, relatedLift.unit, relatedLift.assisted)
          }}
          × {{ set.reps }}
        </li>
      </ul>
    </div>
  </div>
</template>
