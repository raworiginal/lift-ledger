import type { ExercisePickerOption } from "~~/shared/types/workouts";
import type { AsyncStatus } from "./useCurrentDraft";

const DEBOUNCE_MS = 200;

export function useExerciseSearch() {
  const requestFetch = useRequestFetch();
  const query = shallowRef("");
  const results = shallowRef<ExercisePickerOption[]>([]);
  const status = shallowRef<AsyncStatus>("idle");
  let timer: ReturnType<typeof setTimeout> | undefined;
  let controller: AbortController | null = null;

  function cancel() {
    clearTimeout(timer);
    controller?.abort();
    controller = null;
  }

  async function run(term: string) {
    const current = new AbortController();
    controller = current;
    status.value = "pending";
    try {
      const page = await requestFetch<{ items: ExercisePickerOption[] }>(
        "/api/exercises/picker",
        {
          query: { search: term.trim() || undefined },
          signal: current.signal,
        },
      );
      if (current.signal.aborted) return;
      results.value = page.items;
      status.value = "success";
    } catch {
      if (current.signal.aborted) return;
      results.value = [];
      status.value = "error";
    }
  }

  function search(term: string) {
    query.value = term;
    cancel();
    status.value = "pending";
    if (term.trim()) timer = setTimeout(() => void run(term), DEBOUNCE_MS);
    else void run(term);
  }

  function retry() {
    cancel();
    void run(query.value);
  }

  onScopeDispose(cancel);

  return { results, status, search, retry, cancel };
}
