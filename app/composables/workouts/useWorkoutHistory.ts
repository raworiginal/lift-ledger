import type {
  CompletedWorkoutPage,
  WorkoutSummary,
} from "~~/shared/types/workouts";
import { workoutCacheKey } from "~/utils/workout-cache";
import type { AsyncStatus } from "./useCurrentDraft";

const PAGE_SIZE = 20;

export function useWorkoutHistory() {
  const requestFetch = useRequestFetch();
  const fetchPage = (cursor?: string) =>
    requestFetch<CompletedWorkoutPage>("/api/workouts", {
      query: { limit: PAGE_SIZE, cursor },
    });

  const {
    data: firstPage,
    status: firstStatus,
    refresh: refreshFirstPage,
  } = useAsyncData<CompletedWorkoutPage | null>(
    workoutCacheKey("history"),
    () => fetchPage(),
    { default: () => null },
  );

  const subsequentPages = ref<CompletedWorkoutPage[]>([]);
  const loadingMore = ref(false);
  const loadMoreFailed = ref(false);
  let generation = 0;

  watch(
    firstPage,
    () => {
      generation++;
      subsequentPages.value = [];
    },
    { flush: "sync" },
  );

  const items = computed<WorkoutSummary[]>(() => [
    ...(firstPage.value?.items ?? []),
    ...subsequentPages.value.flatMap((page) => page.items),
  ]);
  const nextCursor = computed(() => {
    const lastPage = subsequentPages.value.at(-1);
    return lastPage
      ? lastPage.nextCursor
      : (firstPage.value?.nextCursor ?? null);
  });
  const hasMore = computed(() => nextCursor.value !== null);
  const status = computed<AsyncStatus>(() => {
    if (firstStatus.value === "pending" || loadingMore.value) return "pending";
    if (firstStatus.value === "error" || loadMoreFailed.value) return "error";
    return firstStatus.value;
  });

  async function loadMore() {
    const cursor = nextCursor.value;
    if (!cursor || loadingMore.value || firstStatus.value === "pending") return;

    const requestGeneration = generation;
    loadingMore.value = true;
    loadMoreFailed.value = false;
    try {
      const page = await fetchPage(cursor);
      if (requestGeneration !== generation) return;
      subsequentPages.value = [...subsequentPages.value, page];
    } catch {
      if (requestGeneration !== generation) return;
      loadMoreFailed.value = true;
    } finally {
      loadingMore.value = false;
    }
  }

  function refresh() {
    loadMoreFailed.value = false;
    generation++;
    subsequentPages.value = [];
    return refreshFirstPage();
  }

  function retry() {
    return loadMoreFailed.value ? loadMore() : refresh();
  }

  return { items, hasMore, status, loadMore, refresh, retry };
}
