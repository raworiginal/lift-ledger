import { z } from "zod";

const exerciseIdSchema = z.string().trim().min(1).max(200);

export const routineIdSchema = z.uuid();

export const routineInputSchema = z.object({
  title: z.string().trim().min(1).max(80),
  focus: z.string().trim().min(1).max(50),
  exercises: z
    .array(
      z.object({
        exerciseId: exerciseIdSchema,
        alternatives: z.array(exerciseIdSchema).max(3),
      }),
    )
    .min(1)
    .max(30)
    .superRefine((items, context) => {
      const seen = new Set<string>();
      const plannedExercises = new Set(items.map((item) => item.exerciseId));
      items.forEach((item, index) => {
        if (seen.has(item.exerciseId)) {
          context.addIssue({
            code: "custom",
            message: "An exercise can only appear once in a routine.",
            path: [index, "exerciseId"],
          });
        }
        seen.add(item.exerciseId);
        if (item.alternatives.includes(item.exerciseId)) {
          context.addIssue({
            code: "custom",
            message: "An exercise cannot be its own alternative.",
            path: [index, "alternatives"],
          });
        }
        if (new Set(item.alternatives).size !== item.alternatives.length) {
          context.addIssue({
            code: "custom",
            message: "Alternatives must be unique.",
            path: [index, "alternatives"],
          });
        }
        if (item.alternatives.some((id) => plannedExercises.has(id))) {
          context.addIssue({
            code: "custom",
            message: "An alternative cannot also be a planned exercise.",
            path: [index, "alternatives"],
          });
        }
      });
    }),
});

export const startRoutineWorkoutSchema = z.object({
  routineId: routineIdSchema,
});
