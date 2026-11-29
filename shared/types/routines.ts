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

export interface RoutineInput {
  title: string;
  focus: string;
  exercises: Array<{
    exerciseId: string;
    alternatives: string[];
  }>;
}

export interface RoutineProgression {
  routineId: string;
  items: ExerciseProgression[];
}
