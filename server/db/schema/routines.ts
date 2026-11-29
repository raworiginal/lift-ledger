import {
  index,
  integer,
  pgTable,
  text,
  uuid,
  varchar,
} from "drizzle-orm/pg-core";
import { user } from "#auth/schema";
import { exercises } from "./exercises";

export const routines = pgTable(
  "routines",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    title: varchar("title", { length: 80 }).notNull(),
    focus: varchar("focus", { length: 50 }).notNull(),
  },
  (table) => [index("routines_user_idx").on(table.userId)],
);

export const routineExercises = pgTable(
  "routine_exercises",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    routineId: uuid("routine_id")
      .notNull()
      .references(() => routines.id, { onDelete: "cascade" }),
    exerciseId: text("exercise_id")
      .notNull()
      .references(() => exercises.id, { onDelete: "restrict" }),
    position: integer("position").notNull(),
  },
  (table) => [
    index("routine_exercises_routine_position_idx").on(
      table.routineId,
      table.position,
    ),
  ],
);

export const routineExerciseAlternatives = pgTable(
  "routine_exercise_alternatives",
  {
    routineExerciseId: uuid("routine_exercise_id")
      .notNull()
      .references(() => routineExercises.id, { onDelete: "cascade" }),
    exerciseId: text("exercise_id")
      .notNull()
      .references(() => exercises.id, { onDelete: "restrict" }),
    position: integer("position").notNull(),
  },
  (table) => [
    index("routine_exercise_alternatives_parent_idx").on(
      table.routineExerciseId,
      table.position,
    ),
  ],
);
