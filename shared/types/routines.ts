import type { z } from "zod";
import type { routineInputSchema } from "../validation/routines";
import type { ExerciseOption, ExerciseProgression } from "./workouts";

export interface RoutineExercise {
  exerciseId: string;
  name: string;
  alternatives: ExerciseOption[];
}

export interface Routine {
  id: string;
  title: string;
  focus: string;
  exercises: RoutineExercise[];
}

export type RoutineInput = z.input<typeof routineInputSchema>;

export interface RoutineProgression {
  routineId: string;
  items: ExerciseProgression[];
}
