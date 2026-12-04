<script setup lang="ts">
import type { ExercisePickerOption } from "~~/shared/types/workouts";
import type { Routine, RoutineInput } from "~~/shared/types/routines";
import { routineInputSchema } from "~~/shared/validation/routines";
import { useExerciseSearch } from "~/composables/workouts/useExerciseSearch";
import ExercisePicker from "~/components/workouts/presentational/ExercisePicker.vue";

interface EditableExercise {
  exerciseId: string;
  name: string;
  alternatives: ExercisePickerOption[];
}

const props = defineProps<{
  open: boolean;
  routine: Routine | null;
  saving: boolean;
  error: string | null;
}>();

const emit = defineEmits<{
  "update:open": [open: boolean];
  submit: [input: RoutineInput];
}>();

const exerciseSearch = useExerciseSearch();
const { results, status: searchStatus } = exerciseSearch;
const pickerOpen = ref(false);
const pickerTarget = ref<"exercise" | "alternative">("exercise");
const alternativeParentId = ref<string | null>(null);
const pickerQuery = ref("");
const validationError = ref<string | null>(null);
const form = reactive({
  title: "",
  focus: "",
  exercises: [] as EditableExercise[],
});

watch(
  () => [props.open, props.routine] as const,
  ([open, routine]) => {
    if (!open) return;

    form.title = routine?.title ?? "";
    form.focus = routine?.focus ?? "";
    form.exercises =
      routine?.exercises.map((exercise) => ({
        exerciseId: exercise.exerciseId,
        name: exercise.name,
        alternatives: exercise.alternatives.map((alternative) => ({
          ...alternative,
          recent: false,
        })),
      })) ?? [];
    validationError.value = null;
  },
  { immediate: true },
);

watch(pickerOpen, (open) => {
  if (open) exerciseSearch.search(pickerQuery.value);
  else exerciseSearch.cancel();
});

function openExercisePicker(
  target: "exercise" | "alternative",
  parentId?: string,
) {
  pickerTarget.value = target;
  alternativeParentId.value = parentId ?? null;
  pickerQuery.value = "";
  pickerOpen.value = true;
}

function selectExercise(exerciseId: string) {
  const selected = results.value.find((exercise) => exercise.id === exerciseId);
  if (!selected) return;

  if (pickerTarget.value === "exercise") {
    if (
      form.exercises.some(
        (exercise) =>
          exercise.exerciseId === exerciseId ||
          exercise.alternatives.some(
            (alternative) => alternative.id === exerciseId,
          ),
      )
    ) {
      return;
    }

    form.exercises.push({
      exerciseId: selected.id,
      name: selected.name,
      alternatives: [],
    });
  } else {
    const parent = form.exercises.find(
      (exercise) => exercise.exerciseId === alternativeParentId.value,
    );
    if (
      parent &&
      parent.alternatives.length < 3 &&
      exerciseId !== parent.exerciseId &&
      !form.exercises.some((exercise) => exercise.exerciseId === exerciseId) &&
      !parent.alternatives.some((alternative) => alternative.id === exerciseId)
    ) {
      parent.alternatives.push(selected);
    }
  }

  validationError.value = null;
  pickerOpen.value = false;
}

function moveExercise(index: number, offset: -1 | 1) {
  const target = index + offset;
  if (target < 0 || target >= form.exercises.length) return;
  const [exercise] = form.exercises.splice(index, 1);
  if (exercise) form.exercises.splice(target, 0, exercise);
}

function submit() {
  const input = {
    title: form.title,
    focus: form.focus,
    exercises: form.exercises.map((exercise) => ({
      exerciseId: exercise.exerciseId,
      alternatives: exercise.alternatives.map((alternative) => alternative.id),
    })),
  };
  const parsed = routineInputSchema.safeParse(input);
  if (!parsed.success) {
    validationError.value =
      parsed.error.issues[0]?.message ?? "Check the routine details.";
    return;
  }

  validationError.value = null;
  emit("submit", parsed.data);
}
</script>

<template>
  <UModal
    :open="open"
    :title="routine ? 'Edit routine' : 'Create routine'"
    description="Set a focus and arrange exercises with optional alternatives."
    @update:open="emit('update:open', $event)"
  >
    <template #body>
      <form class="space-y-5" @submit.prevent="submit">
        <UAlert
          v-if="validationError || error"
          color="error"
          variant="subtle"
          :title="validationError ?? error ?? undefined"
        />
        <UFormField label="Title" name="title">
          <UInput
            v-model="form.title"
            maxlength="80"
            class="w-full"
            :disabled="saving"
          />
        </UFormField>
        <UFormField
          label="Focus"
          name="focus"
          help="For example: Push, Pull, or Legs"
        >
          <UInput
            v-model="form.focus"
            maxlength="50"
            class="w-full"
            :disabled="saving"
          />
        </UFormField>

        <section class="space-y-3">
          <div class="flex items-center justify-between gap-2">
            <h3 class="font-semibold text-highlighted">Exercises</h3>
            <UButton
              type="button"
              size="sm"
              color="neutral"
              variant="outline"
              icon="i-lucide-plus"
              :disabled="saving"
              @click="openExercisePicker('exercise')"
            >
              Add exercise
            </UButton>
          </div>

          <p v-if="form.exercises.length === 0" class="text-sm text-muted">
            Add at least one exercise from the catalog.
          </p>
          <ol class="space-y-3">
            <li
              v-for="(exercise, index) in form.exercises"
              :key="exercise.exerciseId"
              class="rounded-lg border border-default p-3"
            >
              <div class="flex items-start justify-between gap-3">
                <div class="min-w-0">
                  <p class="font-medium text-highlighted">
                    {{ index + 1 }}. {{ exercise.name }}
                  </p>
                  <ul
                    v-if="exercise.alternatives.length"
                    class="mt-2 space-y-1 text-sm text-muted"
                  >
                    <li
                      v-for="alternative in exercise.alternatives"
                      :key="alternative.id"
                      class="flex items-center justify-between gap-2"
                    >
                      <span>{{ alternative.name }}</span>
                      <UButton
                        type="button"
                        size="xs"
                        color="neutral"
                        variant="ghost"
                        icon="i-lucide-x"
                        :disabled="saving"
                        :aria-label="`Remove ${alternative.name} alternative`"
                        @click="
                          exercise.alternatives = exercise.alternatives.filter(
                            (item) => item.id !== alternative.id,
                          )
                        "
                      />
                    </li>
                  </ul>
                  <UButton
                    v-if="exercise.alternatives.length < 3"
                    type="button"
                    size="xs"
                    color="neutral"
                    variant="link"
                    class="mt-2 px-0"
                    :disabled="saving"
                    @click="
                      openExercisePicker('alternative', exercise.exerciseId)
                    "
                  >
                    Add alternative ({{ exercise.alternatives.length }}/3)
                  </UButton>
                </div>
                <div class="flex shrink-0 items-center">
                  <UButton
                    type="button"
                    size="xs"
                    color="neutral"
                    variant="ghost"
                    icon="i-lucide-arrow-up"
                    :disabled="saving || index === 0"
                    :aria-label="`Move ${exercise.name} up`"
                    @click="moveExercise(index, -1)"
                  />
                  <UButton
                    type="button"
                    size="xs"
                    color="neutral"
                    variant="ghost"
                    icon="i-lucide-arrow-down"
                    :disabled="saving || index === form.exercises.length - 1"
                    :aria-label="`Move ${exercise.name} down`"
                    @click="moveExercise(index, 1)"
                  />
                  <UButton
                    type="button"
                    size="xs"
                    color="error"
                    variant="ghost"
                    icon="i-lucide-trash-2"
                    :disabled="saving"
                    :aria-label="`Remove ${exercise.name}`"
                    @click="form.exercises.splice(index, 1)"
                  />
                </div>
              </div>
            </li>
          </ol>
        </section>

        <div class="flex justify-end gap-2 border-t border-muted pt-4">
          <UButton
            type="button"
            color="neutral"
            variant="ghost"
            @click="emit('update:open', false)"
          >
            Cancel
          </UButton>
          <UButton type="submit" :loading="saving" :disabled="saving">
            Save routine
          </UButton>
        </div>
      </form>
    </template>
  </UModal>

  <ExercisePicker
    :open="pickerOpen"
    :query="pickerQuery"
    :results="results"
    :status="searchStatus"
    @update:open="pickerOpen = $event"
    @search="
      (query) => {
        pickerQuery = query;
        exerciseSearch.search(query);
      }
    "
    @select="selectExercise"
    @retry="exerciseSearch.retry"
  />
</template>
