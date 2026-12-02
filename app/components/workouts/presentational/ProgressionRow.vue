<script setup lang="ts">
import type {
  ExerciseProgression,
  ProgressionStatus,
} from "~~/shared/types/workouts";
import ProgressionTrend from "~/components/workouts/presentational/ProgressionTrend.vue";
import { formatSetWeight, formatWeightOneDecimal } from "~/utils/format-weight";

const props = defineProps<{
  item: ExerciseProgression;
}>();

const trendOpen = shallowRef(false);

const messages: Record<Exclude<ProgressionStatus, "ready">, string> = {
  below: "Below range. Hold or reduce the weight.",
  stalled: "No progress in 3 sessions.",
  building: "Add reps at this weight.",
};

const workingWeight = computed(() =>
  formatSetWeight(
    props.item.workingWeight,
    props.item.unit,
    props.item.assisted,
    formatWeightOneDecimal,
  ),
);

const message = computed(() => {
  if (props.item.status !== "ready") return messages[props.item.status];
  if (props.item.suggestedWeight) {
    const next = formatSetWeight(
      props.item.suggestedWeight,
      props.item.unit,
      props.item.assisted,
      formatWeightOneDecimal,
    );
    return `Next: ${next}`;
  }
  return props.item.assisted ? "Bodyweight reached." : "Add weight";
});
</script>

<template>
  <li class="space-y-3 py-4 first:pt-0 last:pb-0">
    <div class="flex flex-wrap items-baseline justify-between gap-2">
      <h3 class="font-medium text-highlighted">{{ item.name }}</h3>
      <div class="flex flex-wrap items-center justify-end gap-x-3 gap-y-1">
        <p class="text-sm tabular-nums text-muted">
          {{ workingWeight }} · {{ item.reps.join(" · ") }}
        </p>
        <button
          v-if="item.weightHistory.length > 0"
          type="button"
          class="text-xs font-medium text-primary underline-offset-2 hover:underline focus-visible:rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          :aria-expanded="trendOpen"
          :aria-controls="`progression-trend-${item.exerciseId}`"
          @click="trendOpen = !trendOpen"
        >
          {{ trendOpen ? "Hide trend" : "View trend" }}
        </button>
      </div>
    </div>
    <UProgress
      :model-value="item.progress * 100"
      :max="100"
      size="sm"
      aria-label="Progress toward the top of the rep range"
    />
    <p class="text-sm text-muted">{{ message }}</p>
    <ProgressionTrend
      v-if="trendOpen"
      :id="`progression-trend-${item.exerciseId}`"
      :history="item.weightHistory"
      :unit="item.unit"
      :assisted="item.assisted"
    />
  </li>
</template>
