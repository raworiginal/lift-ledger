<script setup lang="ts">
import type { NextSetSuggestion } from "~~/shared/progression/progression";
import type { WorkoutSet, WorkoutUnit } from "~~/shared/types/workouts";
import { formatSetWeight } from "~/utils/format-weight";

defineProps<{
  sets: WorkoutSet[];
  unit: WorkoutUnit;
  assisted?: boolean;
  suggestion?: NextSetSuggestion | null;
}>();
</script>

<template>
  <div class="ledger-reference space-y-1 border-l-2 pl-3 text-sm">
    <p class="ledger-accent-ochre font-medium">Last time</p>
    <ul class="flex flex-wrap gap-x-4 gap-y-1 tabular-nums text-highlighted">
      <li v-for="set in sets" :key="set.id">
        {{ formatSetWeight(set.weight, unit, assisted ?? false) }} ×
        {{ set.reps }}
      </li>
    </ul>
    <p v-if="suggestion" class="text-highlighted">
      <span class="font-medium">Set {{ suggestion.setNumber }} — try for:</span>
      {{ formatSetWeight(suggestion.weight, unit, assisted ?? false) }} ×
      {{ suggestion.reps }}
    </p>
  </div>
</template>
