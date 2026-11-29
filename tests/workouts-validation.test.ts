import assert from "node:assert/strict";
import test from "node:test";
import {
  focusSchema,
  repsInputSchema,
  startWorkoutRequestSchema,
  unitSchema,
  weightEntrySchema,
  weightInputSchema,
  workoutDateSchema,
  workoutSetInputSchema,
} from "../shared/validation/workouts";

const today = "2026-11-20";
const dateSchema = workoutDateSchema(today);

test("starting a workout can optionally select a routine", () => {
  assert.equal(
    startWorkoutRequestSchema.safeParse({
      today,
      date: today,
      focus: "Push",
      unit: "lb",
      routineId: "9f6b7a71-d351-4650-ae11-83c73ad9ec7a",
    }).success,
    true,
  );
});

test("date rejects values that are not real calendar dates", () => {
  assert.equal(dateSchema.safeParse("2026-02-30").success, false);
  assert.equal(dateSchema.safeParse("2026-02-29").success, false);
  assert.equal(dateSchema.safeParse("not-a-date").success, false);
});

test("date accepts leap days in leap years", () => {
  assert.equal(dateSchema.safeParse("2024-02-29").success, true);
});

test("date rejects future dates and accepts today and past dates", () => {
  assert.equal(dateSchema.safeParse("2026-11-21").success, false);
  assert.equal(dateSchema.safeParse(today).success, true);
  assert.equal(dateSchema.safeParse("2025-01-01").success, true);
});

test("focus is trimmed and required", () => {
  const result = focusSchema.safeParse("  Push  ");

  assert.equal(result.success, true);
  if (result.success) assert.equal(result.data, "Push");
  assert.equal(focusSchema.safeParse("").success, false);
  assert.equal(focusSchema.safeParse("   ").success, false);
});

test("focus accepts up to 50 characters and rejects 51", () => {
  assert.equal(focusSchema.safeParse("a".repeat(50)).success, true);
  assert.equal(focusSchema.safeParse("a".repeat(51)).success, false);
});

test("focus accepts a realistic multi-muscle focus", () => {
  assert.equal(
    focusSchema.safeParse("Triceps, Chest, and Shoulders").success,
    true,
  );
});

test("unit accepts kg and lb only", () => {
  assert.equal(unitSchema.safeParse("kg").success, true);
  assert.equal(unitSchema.safeParse("lb").success, true);
  assert.equal(unitSchema.safeParse("stone").success, false);
});

test("weight rejects blank input instead of treating it as zero", () => {
  assert.equal(weightInputSchema.safeParse("").success, false);
  assert.equal(weightInputSchema.safeParse("   ").success, false);
});

test("weight accepts negative values for assistance and zero", () => {
  assert.equal(weightInputSchema.safeParse("-5").success, true);
  assert.equal(weightInputSchema.safeParse("-20.50").success, true);
  assert.equal(weightInputSchema.safeParse("0").success, true);
});

test("weight rejects a bare or doubled minus sign and a minus after digits", () => {
  assert.equal(weightInputSchema.safeParse("-").success, false);
  assert.equal(weightInputSchema.safeParse("--5").success, false);
  assert.equal(weightInputSchema.safeParse("5-").success, false);
});

test("weight range is symmetric around zero", () => {
  assert.equal(weightInputSchema.safeParse("-9999.99").success, true);
  assert.equal(weightInputSchema.safeParse("-10000").success, false);
});

test("weight entry rejects a typed minus sign", () => {
  assert.equal(weightEntrySchema.safeParse("20").success, true);
  assert.equal(weightEntrySchema.safeParse("0").success, true);
  assert.equal(weightEntrySchema.safeParse("-20").success, false);
});

test("weight rejects more than two decimal places", () => {
  assert.equal(weightInputSchema.safeParse("10.123").success, false);
  assert.equal(weightInputSchema.safeParse("10.12").success, true);
});

test("weight accepts 9999.99 and rejects 10000", () => {
  assert.equal(weightInputSchema.safeParse("9999.99").success, true);
  assert.equal(weightInputSchema.safeParse("10000").success, false);
});

test("reps rejects fractions and zero", () => {
  assert.equal(repsInputSchema.safeParse("1.5").success, false);
  assert.equal(repsInputSchema.safeParse("0").success, false);
});

test("reps accepts 1 through 100 and rejects 101", () => {
  assert.equal(repsInputSchema.safeParse("12").success, true);
  assert.equal(repsInputSchema.safeParse("1").success, true);
  assert.equal(repsInputSchema.safeParse("100").success, true);
  assert.equal(repsInputSchema.safeParse("101").success, false);
});

test("set input converts validated strings to numbers", () => {
  const result = workoutSetInputSchema.safeParse({
    weight: "135.5",
    reps: "8",
  });

  assert.equal(result.success, true);
  if (result.success) {
    assert.deepEqual(result.data, { weight: 135.5, reps: 8 });
  }
});
