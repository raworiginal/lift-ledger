<script setup lang="ts">
import ProgressionRow from "~/components/workouts/presentational/ProgressionRow.vue";
import type { AsyncStatus } from "~/composables/workouts/useCurrentDraft";
import type {
  ExerciseProgression,
  TrainingPreferences,
} from "~~/shared/types/workouts";
import type { TabsItem } from "@nuxt/ui";
import { formatWeightOneDecimal } from "~/utils/format-weight";

const props = defineProps<{
  items: ExerciseProgression[];
  preferences: TrainingPreferences | null;
  status: AsyncStatus;
  focuses: string[];
  activeFocus: string | null;
}>();

const emit = defineEmits<{
  retry: [];
  "update:activeFocus": [value: string | null];
}>();

const readyCount = computed(
  () => props.items.filter((item) => item.status === "ready").length,
);
const focusPrefix = "focus:";
const tabs = computed<TabsItem[]>(() => [
  { label: "Recent", value: "recent" },
  ...props.focuses.map((focus) => ({
    label: focus,
    value: `${focusPrefix}${focus}`,
  })),
]);

function selectTab(value: string | number) {
  const tab = String(value);
  emit(
    "update:activeFocus",
    tab.startsWith(focusPrefix) ? tab.slice(focusPrefix.length) : null,
  );
}
</script>

<template>
  <UCard class="border border-default shadow-none">
    <div class="space-y-4">
      <div class="flex flex-wrap items-start justify-between gap-2">
        <div class="space-y-1">
          <h2 class="ledger-heading text-xl font-semibold text-highlighted">
            Progression
          </h2>
          <p v-if="preferences" class="text-sm text-muted">
            Range {{ preferences.repMin }}–{{ preferences.repMax }} · +{{
              formatWeightOneDecimal(preferences.weightStep)
            }}
            {{ preferences.unit }} ·
            <ULink to="/app/profile" class="text-primary">Change</ULink>
          </p>
        </div>
        <p
          v-if="status === 'success' && items.length > 0"
          class="text-sm text-muted tabular-nums"
        >
          {{ readyCount }} ready
        </p>
      </div>

      <UTabs
        :items="tabs"
        :model-value="
          activeFocus === null ? 'recent' : `${focusPrefix}${activeFocus}`
        "
        :content="false"
        class="w-full items-start overflow-x-auto"
        :ui="{ list: 'w-max min-w-full', trigger: 'shrink-0' }"
        @update:model-value="selectTab"
      />

      <div
        v-if="status === 'error'"
        class="flex flex-wrap items-center justify-between gap-2"
        role="alert"
      >
        <p class="text-sm text-error">Could not load your progression.</p>
        <UButton
          size="sm"
          color="neutral"
          variant="outline"
          @click="emit('retry')"
        >
          Try again
        </UButton>
      </div>
      <p
        v-else-if="status === 'idle' || status === 'pending'"
        class="text-sm text-muted"
        role="status"
      >
        Loading your progression…
      </p>
      <template v-else>
        <div
          v-if="items.length > 0"
          :key="activeFocus ?? ''"
          class="max-h-96 overflow-y-auto"
          role="region"
          aria-label="Exercise progression"
          tabindex="0"
        >
          <ul class="divide-y divide-default">
            <ProgressionRow
              v-for="item in items"
              :key="item.exerciseId"
              :item="item"
            />
          </ul>
        </div>
        <p v-else-if="activeFocus" class="text-sm text-muted">
          No exercises trained for this focus in the last 28 days.
        </p>
        <p v-else class="text-sm text-muted">
          No exercises trained in the last 28 days. Finish a workout to see your
          progression here.
        </p>
      </template>
    </div>
  </UCard>
</template>
