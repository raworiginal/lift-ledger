import assert from "node:assert/strict";
import test from "node:test";
import { routineInputSchema } from "../shared/validation/routines";

test("a routine accepts ordered exercises with up to three alternatives", () => {
  const result = routineInputSchema.safeParse({
    title: "Upper body",
    focus: "Push",
    exercises: [
      {
        exerciseId: "barbell-bench-press",
        alternatives: [
          "dumbbell-bench-press",
          "machine-chest-press",
          "push-up",
        ],
      },
    ],
  });

  assert.equal(result.success, true);
});

test("a routine requires a title, focus, and at least one exercise", () => {
  assert.equal(
    routineInputSchema.safeParse({
      title: "",
      focus: "",
      exercises: [],
    }).success,
    false,
  );
});

test("a routine rejects more than three alternatives", () => {
  assert.equal(
    routineInputSchema.safeParse({
      title: "Upper body",
      focus: "Push",
      exercises: [
        {
          exerciseId: "barbell-bench-press",
          alternatives: ["a", "b", "c", "d"],
        },
      ],
    }).success,
    false,
  );
});

test("a routine rejects duplicate exercises and self or repeated alternatives", () => {
  const duplicateExercise = routineInputSchema.safeParse({
    title: "Upper body",
    focus: "Push",
    exercises: [
      { exerciseId: "bench", alternatives: [] },
      { exerciseId: "bench", alternatives: [] },
    ],
  });
  const invalidAlternatives = routineInputSchema.safeParse({
    title: "Upper body",
    focus: "Push",
    exercises: [{ exerciseId: "bench", alternatives: ["bench", "row", "row"] }],
  });
  const plannedAsAlternative = routineInputSchema.safeParse({
    title: "Upper body",
    focus: "Push",
    exercises: [
      { exerciseId: "bench", alternatives: ["row"] },
      { exerciseId: "row", alternatives: [] },
    ],
  });

  assert.equal(duplicateExercise.success, false);
  assert.equal(invalidAlternatives.success, false);
  assert.equal(plannedAsAlternative.success, false);
});
