<script setup lang="ts">
import type { ExercisePickerOption } from "~~/shared/types/workouts";
import type { AsyncStatus } from "~/composables/workouts/useCurrentDraft";

const props = defineProps<{
  open: boolean;
  query: string;
  results: ExercisePickerOption[];
  status: AsyncStatus;
}>();

const emit = defineEmits<{
  "update:open": [open: boolean];
  search: [query: string];
  select: [exerciseId: string];
  retry: [];
}>();

const groups = computed(() =>
  [
    {
      label: "Recent exercises",
      items: props.results.filter((exercise) => exercise.recent),
    },
    {
      label: "Exercise catalog",
      items: props.results.filter((exercise) => !exercise.recent),
    },
  ].filter((group) => group.items.length),
);
</script>

<template>
  <UModal
    :open="open"
    title="Add an exercise"
    description="Choose a recent exercise or search the catalog."
    @update:open="emit('update:open', $event)"
  >
    <template #body>
      <div class="space-y-4">
        <UInput
          :model-value="query"
          type="search"
          placeholder="Search exercises"
          autocomplete="off"
          class="w-full"
          aria-label="Search exercises"
          @update:model-value="emit('search', String($event ?? ''))"
        />

        <p v-if="status === 'pending'" class="text-sm text-muted" role="status">
          Searching…
        </p>
        <div
          v-else-if="status === 'error'"
          class="flex flex-wrap items-center justify-between gap-2"
          role="alert"
        >
          <p class="text-sm text-error">
            Exercises could not be searched. Try again.
          </p>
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
          v-else-if="status === 'success' && results.length === 0"
          class="text-sm text-muted"
        >
          No exercises match that search.
        </p>
        <div
          v-else-if="results.length"
          class="max-h-96 space-y-3 overflow-y-auto"
        >
          <div v-for="group in groups" :key="group.label">
            <h3 class="px-2 text-sm font-medium text-muted">
              {{ group.label }}
            </h3>
            <ul class="space-y-1" :aria-label="group.label">
              <li v-for="exercise in group.items" :key="exercise.id">
                <UButton
                  block
                  color="neutral"
                  variant="ghost"
                  class="justify-start"
                  @click="emit('select', exercise.id)"
                >
                  <span class="flex flex-col items-start text-left">
                    <span class="text-highlighted">{{ exercise.name }}</span>
                    <span v-if="exercise.equipment" class="text-xs text-muted">
                      {{ exercise.equipment.replaceAll("_", " ") }}
                    </span>
                  </span>
                </UButton>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </template>
  </UModal>
</template>
