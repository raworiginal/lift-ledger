import type { z } from "zod";
import type { trainingPreferencesSchema } from "../validation/progression";

export type WorkoutStatus = "draft" | "completed";
export type WorkoutUnit = "kg" | "lb";

export interface WorkoutSummary {
  id: string;
  workoutDate: string;
  focus: string;
  unit: WorkoutUnit;
  status: WorkoutStatus;
  completedAt: string | null;
  setCount: number;
}

export interface CompletedWorkoutPage {
  items: WorkoutSummary[];
  nextCursor: string | null;
}

export interface WorkoutSet {
  id: string;
  exerciseId: string;
  position: number;
  setNumber: number;
  weight: string;
  reps: number;
}

export interface LastTime {
  workoutId: string;
  workoutDate: string;
  unit: WorkoutUnit;
  sets: WorkoutSet[];
}

export interface RelatedLift {
  exerciseId: string;
  exerciseName: string;
  assisted: boolean;
  workoutId: string;
  workoutDate: string;
  unit: WorkoutUnit;
  sets: WorkoutSet[];
}

export interface WorkoutExerciseGroup {
  exerciseId: string;
  name: string;
  assisted: boolean;
  position: number;
  routineExerciseId: string | null;
  alternatives: ExerciseOption[];
  sets: WorkoutSet[];
  lastTime: LastTime | null;
  relatedLift: RelatedLift | null;
}

export interface WorkoutActivity {
  activeDates: string[];
  weeklyGoals: WeeklyTrainingGoal[];
  workouts: WorkoutSummary[];
}

export interface WeeklyTrainingGoal {
  effectiveWeek: string;
  days: number;
}

export interface WorkoutDetail extends WorkoutSummary {
  exercises: WorkoutExerciseGroup[];
}

export interface ExerciseOption {
  id: string;
  name: string;
  equipment: string | null;
}

export interface ExercisePickerOption extends ExerciseOption {
  recent: boolean;
}

export interface SaveSetInput {
  id: string;
  exerciseId: string;
  weight: string;
  reps: string;
}

export type SaveState = "idle" | "saving" | "saved" | "failed";

export type TrainingPreferences = z.output<typeof trainingPreferencesSchema>;

export type ProgressionStatus = "ready" | "building" | "below" | "stalled";

export interface ExerciseProgression {
  exerciseId: string;
  name: string;
  unit: WorkoutUnit; // unit of the latest session
  assisted: boolean; // weights are zero or negative (assistance)
  lastDate: string; // YYYY-MM-DD
  workingWeight: string;
  reps: number[]; // latest session, in set order
  progress: number; // 0..1
  status: ProgressionStatus;
  suggestedWeight: string | null;
  weightHistory: { date: string; weight: string; reps: number[] }[];
}

export interface WorkoutProgression {
  preferences: TrainingPreferences;
  items: ExerciseProgression[];
  focuses: string[];
}
