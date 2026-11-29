<script setup lang="ts">
import type { WorkoutUnit } from "~~/shared/types/workouts";
import type { Routine } from "~~/shared/types/routines";
import { startWorkoutSchema } from "~~/shared/validation/workouts";

const NO_ROUTINE = "__no_routine__";

const props = defineProps<{
  open: boolean;
  defaultDate: string;
  today: string;
  pending: boolean;
  error?: string;
  defaultUnit: WorkoutUnit;
  routines?: Routine[];
}>();

const emit = defineEmits<{
  "update:open": [open: boolean];
  submit: [
    values: {
      date: string;
      focus: string;
      unit: WorkoutUnit;
      routineId?: string;
    },
  ];
}>();

const state = reactive<{
  date: string;
  focus: string;
  unit: WorkoutUnit;
  routineId: string;
}>({
  date: props.defaultDate,
  focus: "",
  unit: props.defaultUnit,
  routineId: NO_ROUTINE,
});

const schema = computed(() => startWorkoutSchema(props.today));
const routineItems = computed(() => [
  { label: "No routine", value: NO_ROUTINE },
  ...(props.routines ?? []).map((routine) => ({
    label: routine.title,
    value: routine.id,
  })),
]);

const unitItems: Array<{ label: string; value: WorkoutUnit }> = [
  { label: "Pounds (lb)", value: "lb" },
  { label: "Kilograms (kg)", value: "kg" },
];

watch(
  () => props.open,
  (open) => {
    if (!open) return;
    state.date = props.defaultDate;
    state.focus = "";
    state.unit = props.defaultUnit;
    state.routineId = NO_ROUTINE;
  },
);

watch(
  () => state.routineId,
  (routineId) => {
    const routine = props.routines?.find((item) => item.id === routineId);
    if (routine) state.focus = routine.focus;
  },
);

function onSubmit() {
  emit("submit", {
    date: state.date,
    focus: state.focus.trim(),
    unit: state.unit,
    ...(state.routineId !== NO_ROUTINE ? { routineId: state.routineId } : {}),
  });
}
</script>

<template>
  <UModal
    :open="open"
    title="Start a workout"
    description="Pick the date, what you're training, and the unit."
    @update:open="emit('update:open', $event)"
  >
    <template #body>
      <UForm
        :schema="schema"
        :state="state"
        class="space-y-4"
        @submit="onSubmit"
      >
        <UAlert v-if="error" color="error" variant="subtle" :title="error" />

        <UFormField label="Date" name="date">
          <UInput
            v-model="state.date"
            type="date"
            :max="today"
            class="w-full"
          />
        </UFormField>

        <UFormField
          v-if="routines?.length"
          label="Routine"
          name="routineId"
          help="Choose a routine to prefill its exercises, or leave blank."
        >
          <USelect
            v-model="state.routineId"
            :items="routineItems"
            class="w-full"
          />
        </UFormField>

        <UFormField
          label="Focus"
          name="focus"
          help="For example: Push, Legs, Pull"
        >
          <UInput
            v-model="state.focus"
            maxlength="60"
            autocomplete="off"
            class="w-full"
          />
        </UFormField>

        <UFormField label="Unit" name="unit">
          <USelect v-model="state.unit" :items="unitItems" class="w-full" />
        </UFormField>

        <div class="flex justify-end gap-2">
          <UButton
            color="neutral"
            variant="ghost"
            @click="emit('update:open', false)"
          >
            Cancel
          </UButton>
          <UButton type="submit" :loading="pending" :disabled="pending">
            Start workout
          </UButton>
        </div>
      </UForm>
    </template>
  </UModal>
</template>
