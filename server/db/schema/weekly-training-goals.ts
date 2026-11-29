import { sql } from "drizzle-orm";
import {
  check,
  date,
  integer,
  pgTable,
  primaryKey,
  text,
  timestamp,
} from "drizzle-orm/pg-core";
import { user } from "#auth/schema";

export const weeklyTrainingGoals = pgTable(
  "weekly_training_goals",
  {
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    effectiveWeek: date("effective_week", { mode: "string" }).notNull(),
    days: integer("days").notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (table) => [
    primaryKey({
      name: "weekly_training_goals_pk",
      columns: [table.userId, table.effectiveWeek],
    }),
    check(
      "weekly_training_goals_days_check",
      sql`${table.days} >= 1 and ${table.days} <= 7`,
    ),
  ],
);
