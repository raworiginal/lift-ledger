import { effectScope, ref } from "vue";
import { describe, expect, it, vi } from "vitest";
import { mockNuxtImport } from "@nuxt/test-utils/runtime";
import { useWorkoutHistory } from "~/composables/workouts/useWorkoutHistory";
import type { AsyncStatus } from "~/composables/workouts/useCurrentDraft";
import type {
  CompletedWorkoutPage,
  WorkoutSummary,
} from "~~/shared/types/workouts";

const firstPage = ref<CompletedWorkoutPage | null>(null);
const requestFetch = vi.fn();

mockNuxtImport("useAsyncData", () => () => ({
  data: firstPage,
  status: ref<AsyncStatus>("success"),
  refresh: vi.fn(async () => {}),
}));
mockNuxtImport("useRequestFetch", () => () => requestFetch);
mockNuxtImport("useUserSession", () => () => ({ user: ref({ id: "u1" }) }));

function workout(id: string): WorkoutSummary {
  return {
    id,
    workoutDate: "2026-11-25",
    focus: "Push",
    unit: "lb",
    status: "completed",
    completedAt: "2026-11-25T10:00:00.000Z",
    setCount: 1,
  };
}

describe("useWorkoutHistory", () => {
  it("uses the first page when it is already present during hydration", async () => {
    firstPage.value = {
      items: [workout("first")],
      nextCursor: "next",
    };
    requestFetch.mockResolvedValue({
      items: [workout("second")],
      nextCursor: null,
    });

    const scope = effectScope();
    const controller = scope.run(() => useWorkoutHistory());
    expect(controller?.items.value.map((item) => item.id)).toEqual(["first"]);

    await controller?.loadMore();
    expect(controller?.items.value.map((item) => item.id)).toEqual([
      "first",
      "second",
    ]);
    expect(controller?.hasMore.value).toBe(false);
    scope.stop();
  });
});
