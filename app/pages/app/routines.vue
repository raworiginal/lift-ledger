<script setup lang="ts">
import type { Routine, RoutineInput } from "~~/shared/types/routines";
import RoutineEditorModal from "~/components/workouts/presentational/RoutineEditorModal.vue";
import { useRoutines } from "~/composables/workouts/useRoutines";
import { useCurrentDraft } from "~/composables/workouts/useCurrentDraft";
import { useTrainingPreferences } from "~/composables/preferences/useTrainingPreferences";
import { localDateString } from "~/utils/workout-dates";
import { readApiError } from "~/utils/workout-errors";

const {
  items: routines,
  status: routinesStatus,
  refresh: refreshRoutines,
  replace: replaceRoutines,
} = useRoutines();
const trainingPreferences = useTrainingPreferences();
const { draft, start: createWorkout } = useCurrentDraft();
const editorOpen = ref(false);
const editingRoutine = shallowRef<Routine | null>(null);
const saving = ref(false);
const startingId = ref<string | null>(null);
const error = ref<string | null>(null);
let editorSession = 0;

onMounted(() => {
  void refreshRoutines();
  void trainingPreferences.load().catch(() => undefined);
});

function openCreate() {
  editorSession++;
  editingRoutine.value = null;
  error.value = null;
  editorOpen.value = true;
}

function openEdit(routine: Routine) {
  editorSession++;
  editingRoutine.value = routine;
  error.value = null;
  editorOpen.value = true;
}

async function saveRoutine(input: RoutineInput) {
  error.value = null;
  const routineId = editingRoutine.value?.id ?? null;
  const session = editorSession;
  saving.value = true;
  try {
    const saved = routineId
      ? await $fetch<Routine>(`/api/routines/${routineId}`, {
          method: "PUT",
          body: input,
        })
      : await $fetch<Routine>("/api/routines", {
          method: "POST",
          body: input,
        });
    const updatedRoutines = routineId
      ? routines.value.map((routine) =>
          routine.id === routineId ? saved : routine,
        )
      : [...routines.value, saved];
    replaceRoutines(updatedRoutines);
    if (editorOpen.value && editorSession === session) {
      editorOpen.value = false;
    }
  } catch (cause) {
    if (editorOpen.value && editorSession === session) {
      error.value = readApiError(cause, "Could not save this routine.").message;
    }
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

    <RoutineEditorModal
      :open="editorOpen"
      :routine="editingRoutine"
      :saving="saving"
      :error="error"
      @update:open="editorOpen = $event"
      @submit="saveRoutine"
    />
  </UContainer>
</template>
