import type { WorkoutProgression } from "~~/shared/types/workouts";
import { workoutCacheKey } from "~/utils/workout-cache";
import { localDateString } from "~/utils/workout-dates";

export function useProgression() {
  const requestFetch = useRequestFetch();
  const activeFocus = shallowRef<string | null>(null);

  function fetchProgression(signal: AbortSignal, focus?: string) {
    return requestFetch<WorkoutProgression>("/api/workouts/progression", {
      query: { today: localDateString(), focus },
      signal,
    });
  }

  const recent = useAsyncData<WorkoutProgression | null>(
    workoutCacheKey("progression"),
    (_nuxtApp, { signal }) => fetchProgression(signal),
    { default: () => null, immediate: false },
  );
  const focused = useAsyncData<WorkoutProgression | null>(
    workoutCacheKey("progression", "focus"),
    (_nuxtApp, { signal }) =>
      fetchProgression(signal, activeFocus.value ?? undefined),
    { default: () => null, immediate: false },
  );

  watch(activeFocus, (focus) => {
    focused.clear();
    if (focus !== null) void focused.refresh();
  });
  onScopeDispose(() => focused.clear());

  const focuses = computed(() => recent.data.value?.focuses ?? []);
  const selected = computed(() =>
    activeFocus.value === null ? recent : focused,
  );
  const items = computed(() => selected.value.data.value?.items ?? []);
  const preferences = computed(
    () =>
      selected.value.data.value?.preferences ??
      recent.data.value?.preferences ??
      null,
  );
  const status = computed(() => selected.value.status.value);

  function refresh() {
    return selected.value.refresh();
  }

  return { activeFocus, focuses, preferences, items, status, refresh };
}
