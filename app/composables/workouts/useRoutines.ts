import type { Routine } from "~~/shared/types/routines";
import type { AsyncStatus } from "./useCurrentDraft";

export function useRoutines() {
  const requestFetch = useRequestFetch();
  const {
    data,
    status,
    refresh: refreshRequest,
  } = useAsyncData<{ items: Routine[] }>(
    "workout-routines",
    (_nuxtApp, { signal }) =>
      requestFetch<{ items: Routine[] }>("/api/routines", { signal }),
    { default: () => ({ items: [] }), immediate: false },
  );

  const items = computed(() => data.value?.items ?? []);
  const currentStatus = computed<AsyncStatus>(() => status.value);

  async function refresh() {
    await refreshRequest();
  }

  function replace(routines: Routine[]) {
    data.value = { items: routines };
  }

  return { items, status: currentStatus, refresh, replace };
}
