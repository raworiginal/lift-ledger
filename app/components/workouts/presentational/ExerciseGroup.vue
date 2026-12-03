<script setup lang="ts">
import type { NextSetSuggestion } from "~~/shared/progression/progression";
import type {
  ExerciseOption,
  LastTime,
  RelatedLift,
  SaveState,
  WorkoutSet,
  WorkoutUnit,
} from "~~/shared/types/workouts";
import { formatWorkoutDate } from "~/utils/workout-dates";
import LastTimeSummary from "./LastTimeSummary.vue";
import SetEntryForm from "./SetEntryForm.vue";
import SetRow from "./SetRow.vue";

const props = defineProps<{
  exerciseId: string;
  name: string;
  assisted?: boolean;
  sets: WorkoutSet[];
  unit: WorkoutUnit;
  lastTime: LastTime | null;
  relatedLift: RelatedLift | null;
  suggestion?: NextSetSuggestion | null;
  alternatives?: ExerciseOption[];
  editable: boolean;
  disabled?: boolean;
  focused: boolean;
  prefill: { weight: string; reps: string };
  prefillSourceId: string | null;
  saveState: SaveState;
  saveError?: string | null;
  editingSetId: string | null;
}>();

const emit = defineEmits<{
  add: [values: { weight: string; reps: string }];
  editSet: [setId: string];
  cancelEdit: [];
  saveSet: [setId: string, values: { weight: string; reps: string }];
  deleteSet: [setId: string];
  remove: [];
  swap: [exerciseId: string];
  focus: [];
}>();

function focusCard() {
  if (!props.focused) emit("focus");
}

function formatCompactSetWeight(weight: string) {
  const value = Number(weight);
  if (props.assisted && value === 0) return "Bodyweight";

  const formattedValue = props.assisted ? `-${Math.abs(value)}` : String(value);
  return `${formattedValue}${props.unit}`;
}
</script>

<template>
  <UCard
    :id="`exercise-${exerciseId}`"
    class="ledger-exercise border shadow-none"
    :class="focused && editable ? 'ring-1 ring-primary/60' : undefined"
    :role="focused ? undefined : 'button'"
    :tabindex="focused ? undefined : 0"
    @click="focusCard"
    @keydown.enter.prevent="focusCard"
    @keydown.space.prevent="focusCard"
  >
    <div class="space-y-4">
      <div class="flex items-center justify-between gap-3">
        <div
          v-if="!focused"
          class="exercise-summary flex min-w-0 flex-1 flex-col items-start gap-y-1 sm:flex-row sm:flex-wrap sm:items-center sm:gap-x-2"
        >
          <h2 class="ledger-heading text-lg font-semibold text-highlighted">
            {{ name }}
          </h2>
          <template v-if="sets.length">
            <div
              class="exercise-summary-sets flex flex-wrap items-center gap-x-2 gap-y-1"
            >
              <span
                v-for="set in sets"
                :key="set.id"
                class="exercise-summary-set inline-flex items-center gap-2 text-sm tabular-nums text-highlighted"
              >
                <span class="text-muted" aria-hidden="true">·</span>
                {{ formatCompactSetWeight(set.weight) }} × {{ set.reps }}
              </span>
            </div>
          </template>
          <span v-else class="text-sm text-muted">No sets yet.</span>
        </div>
        <div v-else class="min-w-0 space-y-1">
          <h2 class="ledger-heading text-xl font-semibold text-highlighted">
            {{ name }}
          </h2>
          <p v-if="lastTime" class="text-sm text-muted">
            Last: {{ formatWorkoutDate(lastTime.workoutDate) }} ·
            {{ lastTime.sets.length }}
            {{ lastTime.sets.length === 1 ? "set" : "sets" }}
          </p>
        </div>
        <UButton
          v-if="focused && editable && sets.length === 0"
          size="sm"
          color="neutral"
          variant="ghost"
          icon="i-lucide-x"
          :disabled="disabled"
          @click="emit('remove')"
        >
          Remove exercise
        </UButton>
      </div>

      <div
        v-if="focused && editable && sets.length === 0 && alternatives?.length"
        class="space-y-2 rounded-md bg-elevated p-3"
      >
        <p class="text-sm text-muted">
          Equipment unavailable? Switch exercise:
        </p>
        <div class="flex flex-wrap gap-2">
          <UButton
            v-for="alternative in alternatives ?? []"
            :key="alternative.id"
            size="xs"
            color="neutral"
            variant="outline"
            :disabled="disabled"
            @click="emit('swap', alternative.id)"
          >
            {{ alternative.name }}
          </UButton>
        </div>
      </div>

      <div v-if="sets.length" v-show="focused" class="ledger-table-frame">
        <div class="ledger-record-grid ledger-column-heading">
          <span class="ledger-record-col-set py-2">Set</span>
          <span class="ledger-record-col-weight py-2">Weight</span>
          <span class="ledger-record-col-reps py-2">Reps</span>
          <span class="ledger-record-spacer" aria-hidden="true" />
          <span class="ledger-record-actions-header" aria-hidden="true" />
        </div>
        <ol class="ledger-set-list" aria-label="Logged sets">
          <SetRow
            v-for="set in sets"
            :key="set.id"
            :set="set"
            :unit="unit"
            :assisted="assisted"
            :editable="editable && focused"
            :editing="editingSetId === set.id"
            :disabled="disabled"
            @edit="emit('editSet', set.id)"
            @cancel="emit('cancelEdit')"
            @save="(values) => emit('saveSet', set.id, values)"
            @delete="emit('deleteSet', set.id)"
          />
        </ol>
      </div>
      <p v-if="focused && !sets.length" class="text-sm text-muted">
        No sets yet.
      </p>

      <div v-show="focused" class="space-y-4">
        <LastTimeSummary
          v-if="editable && (lastTime || relatedLift)"
          :sets="lastTime?.sets ?? []"
          :unit="lastTime?.unit ?? unit"
          :assisted="assisted"
          :suggestion="suggestion"
          :related-lift="relatedLift"
        />
        <SetEntryForm
          v-if="editable"
          :prefill="prefill"
          :prefill-source-id="prefillSourceId"
          :unit="unit"
          :assisted="assisted"
          :state="saveState"
          :error="saveError"
          :disabled="disabled"
          @add="(values) => emit('add', values)"
        />
      </div>
    </div>
  </UCard>
</template>
