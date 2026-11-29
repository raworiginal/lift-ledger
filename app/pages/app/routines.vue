<script setup lang="ts">
import type { ExerciseOption } from "~~/shared/types/workouts";
import type { Routine, RoutineInput } from "~~/shared/types/routines";
import ExercisePicker from "~/components/workouts/presentational/ExercisePicker.vue";
import { useExerciseSearch } from "~/composables/workouts/useExerciseSearch";
import { useRoutines } from "~/composables/workouts/useRoutines";
import { useCurrentDraft } from "~/composables/workouts/useCurrentDraft";
import { useTrainingPreferences } from "~/composables/preferences/useTrainingPreferences";
import { localDateString } from "~/utils/workout-dates";
import { readApiError } from "~/utils/workout-errors";

interface EditableExercise {
  exerciseId: string;
  name: string;
  alternatives: ExerciseOption[];
}

const {
  items: routines,
  status: routinesStatus,
  refresh: refreshRoutines,
  replace: replaceRoutines,
} = useRoutines();
const exerciseSearch = useExerciseSearch();
const { results: exerciseResults, status: exerciseSearchStatus } =
  exerciseSearch;
const trainingPreferences = useTrainingPreferences();
const {
  draft,
  refresh: refreshDraft,
  start: createWorkout,
} = useCurrentDraft();
const editorOpen = ref(false);
const editingId = ref<string | null>(null);
const saving = ref(false);
const startingId = ref<string | null>(null);
const error = ref<string | null>(null);
const pickerOpen = ref(false);
const pickerTarget = ref<"exercise" | "alternative">("exercise");
const alternativeParentId = ref<string | null>(null);
const pickerQuery = ref("");
const form = reactive({
  title: "",
  focus: "",
  exercises: [] as EditableExercise[],
});

onMounted(() => {
  void refreshRoutines();
  void refreshDraft();
  void trainingPreferences.load().catch(() => undefined);
});

watch(pickerOpen, (open) => {
  if (open) exerciseSearch.search(pickerQuery.value);
  else exerciseSearch.cancel();
});

function openCreate() {
  editingId.value = null;
  form.title = "";
  form.focus = "";
  form.exercises = [];
  error.value = null;
  editorOpen.value = true;
}

function openEdit(routine: Routine) {
  editingId.value = routine.id;
  form.title = routine.title;
  form.focus = routine.focus;
  form.exercises = routine.exercises.map((exercise) => ({
    exerciseId: exercise.exerciseId,
    name: exercise.name,
    alternatives: exercise.alternatives.map((alternative) => ({
      ...alternative,
    })),
  }));
  error.value = null;
  editorOpen.value = true;
}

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
  const selected = exerciseSearch.results.value.find(
    (exercise) => exercise.id === exerciseId,
  );
  if (!selected) return;

  if (pickerTarget.value === "exercise") {
    if (form.exercises.some((exercise) => exercise.exerciseId === exerciseId)) {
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
  pickerOpen.value = false;
}

function moveExercise(index: number, offset: -1 | 1) {
  const target = index + offset;
  if (target < 0 || target >= form.exercises.length) return;
  const [exercise] = form.exercises.splice(index, 1);
  if (exercise) form.exercises.splice(target, 0, exercise);
}

async function saveRoutine() {
  error.value = null;
  if (!form.title.trim() || !form.focus.trim() || form.exercises.length === 0) {
    error.value = "Add a title, focus, and at least one exercise.";
    return;
  }

  saving.value = true;
  const input: RoutineInput = {
    title: form.title.trim(),
    focus: form.focus.trim(),
    exercises: form.exercises.map((exercise) => ({
      exerciseId: exercise.exerciseId,
      alternatives: exercise.alternatives.map((alternative) => alternative.id),
    })),
  };
  try {
    const saved = editingId.value
      ? await $fetch<Routine>(`/api/routines/${editingId.value}`, {
          method: "PUT",
          body: input,
        })
      : await $fetch<Routine>("/api/routines", {
          method: "POST",
          body: input,
        });
    const updatedRoutines = editingId.value
      ? routines.value.map((routine) =>
          routine.id === saved.id ? saved : routine,
        )
      : [...routines.value, saved];
    replaceRoutines(updatedRoutines);
    editorOpen.value = false;
  } catch (cause) {
    error.value = readApiError(cause, "Could not save this routine.").message;
  } finally {
    saving.value = false;
  }
}

async function removeRoutine(routine: Routine) {
  if (
    !window.confirm(`Delete "${routine.title}"? Past workouts will remain.`)
  ) {
    return;
  }
  try {
    await $fetch(`/api/routines/${routine.id}`, { method: "DELETE" });
    replaceRoutines(routines.value.filter((item) => item.id !== routine.id));
  } catch (cause) {
    error.value = readApiError(cause, "Could not delete this routine.").message;
  }
}

async function startRoutine(routine: Routine) {
  if (draft.value) {
    error.value =
      "Finish or discard your current workout before starting a routine.";
    return;
  }
  startingId.value = routine.id;
  error.value = null;
  try {
    const workout = await createWorkout({
      date: localDateString(),
      focus: routine.focus,
      unit: trainingPreferences.preferences.value?.unit ?? "lb",
      routineId: routine.id,
    });
    await navigateTo(`/app/workouts/${workout.id}`);
  } catch (cause) {
    error.value = readApiError(cause, "Could not start this routine.").message;
  } finally {
    startingId.value = null;
  }
}
</script>

<template>
  <UContainer class="space-y-8 py-8 sm:py-12">
    <header
      class="flex flex-wrap items-end justify-between gap-4 border-b border-muted pb-6"
    >
      <div class="space-y-2">
        <p
          class="ledger-accent-red text-xs font-semibold tracking-[0.16em] uppercase"
        >
          Training plans
        </p>
        <h1 class="ledger-heading text-3xl font-semibold text-highlighted">
          Routines
        </h1>
        <p class="max-w-2xl text-muted">
          Build repeatable workouts with a few exercise alternatives for busy
          equipment.
        </p>
      </div>
      <UButton icon="i-lucide-plus" @click="openCreate">Create routine</UButton>
    </header>

    <UAlert v-if="error" color="error" variant="subtle" :title="error" />
    <UAlert
      v-if="routinesStatus === 'error'"
      color="warning"
      variant="subtle"
      title="Routines could not be loaded."
    >
      <template #actions>
        <UButton
          size="sm"
          color="neutral"
          variant="outline"
          @click="refreshRoutines()"
        >
          Try again
        </UButton>
      </template>
    </UAlert>

    <p
      v-if="routinesStatus === 'pending'"
      class="text-sm text-muted"
      role="status"
    >
      Loading routines…
    </p>
    <div v-else-if="routines.length" class="grid gap-4 lg:grid-cols-2">
      <UCard
        v-for="routine in routines"
        :key="routine.id"
        class="border border-default shadow-none"
      >
        <div class="space-y-5">
          <div class="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 class="ledger-heading text-xl font-semibold text-highlighted">
                {{ routine.title }}
              </h2>
              <p class="text-sm text-muted">
                {{ routine.focus }} · {{ routine.exercises.length }} exercises
              </p>
            </div>
            <div class="flex gap-2">
              <UButton
                size="sm"
                color="neutral"
                variant="outline"
                :loading="startingId === routine.id"
                :disabled="Boolean(draft)"
                @click="startRoutine(routine)"
              >
                Start
              </UButton>
              <UButton
                size="sm"
                color="neutral"
                variant="ghost"
                aria-label="Edit routine"
                icon="i-lucide-pencil"
                @click="openEdit(routine)"
              />
              <UButton
                size="sm"
                color="error"
                variant="ghost"
                aria-label="Delete routine"
                icon="i-lucide-trash-2"
                @click="removeRoutine(routine)"
              />
            </div>
          </div>
          <ol class="space-y-3">
            <li
              v-for="(exercise, index) in routine.exercises"
              :key="exercise.exerciseId"
              class="border-t border-muted pt-3"
            >
              <p class="font-medium text-highlighted">
                {{ index + 1 }}. {{ exercise.name }}
              </p>
              <p
                v-if="exercise.alternatives.length"
                class="mt-1 text-sm text-muted"
              >
                Alternatives:
                {{ exercise.alternatives.map((item) => item.name).join(", ") }}
              </p>
            </li>
          </ol>
        </div>
      </UCard>
    </div>
    <UCard v-else class="border border-default shadow-none">
      <div class="space-y-2 py-4 text-center">
        <h2 class="ledger-heading text-xl font-semibold text-highlighted">
          No routines yet
        </h2>
        <p class="text-sm text-muted">
          Create one to quickly start a workout with your usual exercises.
        </p>
      </div>
    </UCard>

    <UModal
      v-model:open="editorOpen"
      :title="editingId ? 'Edit routine' : 'Create routine'"
      description="Set a focus and arrange exercises with optional alternatives."
    >
      <template #body>
        <form class="space-y-5" @submit.prevent="saveRoutine">
          <UAlert v-if="error" color="error" variant="subtle" :title="error" />
          <UAlert
            v-if="draft"
            color="warning"
            variant="subtle"
            :title="`A workout is already in progress: ${draft.focus}.`"
          >
            <template #actions>
              <UButton size="sm" :to="`/app/workouts/${draft.id}`">
                Resume workout
              </UButton>
            </template>
          </UAlert>
          <UFormField label="Title" name="title">
            <UInput v-model="form.title" maxlength="80" class="w-full" />
          </UFormField>
          <UFormField
            label="Focus"
            name="focus"
            help="For example: Push, Pull, or Legs"
          >
            <UInput v-model="form.focus" maxlength="50" class="w-full" />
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
                          :aria-label="`Remove ${alternative.name} alternative`"
                          @click="
                            exercise.alternatives =
                              exercise.alternatives.filter(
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
                      :disabled="index === 0"
                      :aria-label="`Move ${exercise.name} up`"
                      @click="moveExercise(index, -1)"
                    />
                    <UButton
                      type="button"
                      size="xs"
                      color="neutral"
                      variant="ghost"
                      icon="i-lucide-arrow-down"
                      :disabled="index === form.exercises.length - 1"
                      :aria-label="`Move ${exercise.name} down`"
                      @click="moveExercise(index, 1)"
                    />
                    <UButton
                      type="button"
                      size="xs"
                      color="error"
                      variant="ghost"
                      icon="i-lucide-trash-2"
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
              @click="editorOpen = false"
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
      :results="exerciseResults"
      :status="exerciseSearchStatus"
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
  </UContainer>
</template>
