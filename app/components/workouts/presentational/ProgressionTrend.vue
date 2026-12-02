<script setup lang="ts">
import type {
  ExerciseProgression,
  WorkoutUnit,
} from "~~/shared/types/workouts";
import { formatSetWeight, formatWeightOneDecimal } from "~/utils/format-weight";
import { formatWorkoutDate } from "~/utils/workout-dates";

const props = defineProps<{
  id: string;
  history: ExerciseProgression["weightHistory"];
  unit: WorkoutUnit;
  assisted: boolean;
}>();

const chart = { width: 320, height: 140 };
const plot = { left: 16, right: 304, top: 14, bottom: 108 };
const selectedIndex = shallowRef(props.history.length - 1);

const points = computed(() => {
  const weights = props.history.map((session) => Number(session.weight));
  const minimum = Math.min(...weights);
  const maximum = Math.max(...weights);
  const padding =
    maximum === minimum ? Math.max(Math.abs(minimum) * 0.1, 1) : 0;
  const range = maximum - minimum + padding * 2;

  return props.history.map((session, index) => {
    const weight = weights[index] ?? 0;
    const x =
      props.history.length === 1
        ? chart.width / 2
        : plot.left +
          (index / (props.history.length - 1)) * (plot.right - plot.left);
    const y =
      plot.bottom -
      ((weight - minimum + padding) / range) * (plot.bottom - plot.top);

    return {
      date: session.date,
      weight: session.weight,
      reps: session.reps,
      x,
      y,
      label: `${formatWorkoutDate(session.date)}: ${formatWeight(session.weight)} · ${session.reps.join(" / ")} reps`,
    };
  });
});

const linePoints = computed(() =>
  points.value.map(({ x, y }) => `${x},${y}`).join(" "),
);
const selectedPoint = computed(
  () => points.value[Math.min(selectedIndex.value, points.value.length - 1)],
);
const firstPoint = computed(() => points.value[0]);
const lastPoint = computed(() => points.value[points.value.length - 1]);
const chartDescription = computed(() => {
  if (points.value.length === 1) {
    return `One workout recorded in the last 28 days. ${points.value[0]?.label ?? ""}`;
  }
  return `${points.value.length} workouts in chronological order, showing working weight over the last 28 days.`;
});

function formatWeight(weight: string): string {
  return formatSetWeight(
    weight,
    props.unit,
    props.assisted,
    formatWeightOneDecimal,
  );
}
</script>

<template>
  <section :id="id" class="space-y-3 rounded-md border border-muted p-3">
    <h4 class="text-sm font-medium text-highlighted">Weight over time</h4>
    <p class="text-xs text-muted">
      Each point is a workout. Select a point to see its date, weight, and reps.
      <template v-if="assisted"> Assistance is shown as assist.</template>
    </p>

    <div
      class="relative aspect-[16/7] min-h-28"
      role="group"
      :aria-label="chartDescription"
    >
      <svg
        class="absolute inset-0 size-full overflow-visible text-muted"
        :viewBox="`0 0 ${chart.width} ${chart.height}`"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        <line
          v-for="guide in [plot.top, (plot.top + plot.bottom) / 2, plot.bottom]"
          :key="guide"
          :x1="plot.left"
          :x2="plot.right"
          :y1="guide"
          :y2="guide"
          stroke="currentColor"
          stroke-opacity="0.35"
          stroke-dasharray="3 4"
        />
        <polyline
          v-if="points.length > 1"
          :points="linePoints"
          fill="none"
          class="text-primary"
          stroke="currentColor"
          stroke-width="2.5"
          stroke-linecap="round"
          stroke-linejoin="round"
        />
      </svg>

      <button
        v-for="(point, index) in points"
        :key="`${point.date}-${index}`"
        type="button"
        class="absolute size-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-default bg-primary shadow-sm outline-offset-2 focus-visible:outline-2 focus-visible:outline-primary"
        :style="{
          left: `${(point.x / chart.width) * 100}%`,
          top: `${(point.y / chart.height) * 100}%`,
        }"
        :aria-label="point.label"
        :aria-pressed="selectedIndex === index"
        :title="point.label"
        @click="selectedIndex = index"
        @focus="selectedIndex = index"
        @mouseenter="selectedIndex = index"
      />
    </div>

    <div class="flex justify-between gap-3 text-xs text-muted">
      <span>{{ firstPoint ? formatWorkoutDate(firstPoint.date) : "" }}</span>
      <span v-if="lastPoint && lastPoint !== firstPoint">
        {{ formatWorkoutDate(lastPoint.date) }}
      </span>
    </div>

    <p
      v-if="firstPoint && lastPoint && firstPoint !== lastPoint"
      class="text-xs text-muted"
    >
      From {{ formatWeight(firstPoint.weight) }} to
      {{ formatWeight(lastPoint.weight) }}
    </p>

    <p v-if="selectedPoint" class="text-sm text-default" aria-live="polite">
      <span class="font-medium">{{
        formatWorkoutDate(selectedPoint.date)
      }}</span>
      <span> · {{ formatWeight(selectedPoint.weight) }}</span>
      <span> · {{ selectedPoint.reps.join(" / ") }} reps</span>
    </p>
    <p v-if="points.length === 1" class="text-xs text-muted">
      Only one workout in this 28-day period. Log another workout to see how
      this lift changes over time.
    </p>
  </section>
</template>
