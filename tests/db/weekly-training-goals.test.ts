import assert from "node:assert/strict";
import { after, before, test } from "node:test";
import { eq } from "drizzle-orm";
import type postgres from "postgres";
import { weeklyTrainingGoals } from "../../server/db/schema/weekly-training-goals";
import {
  listWeeklyTrainingGoals,
  saveWeeklyTrainingGoal,
} from "../../server/utils/weekly-training-goals";
import type { WorkoutDb } from "../../server/utils/workouts";
import { createUser, deleteUser, openTestDatabase } from "./helpers";

let client: ReturnType<typeof postgres>;
let db: WorkoutDb;
const users: string[] = [];
const today = "2026-11-29";

before(async () => {
  const opened = await openTestDatabase();
  client = opened.client;
  db = opened.db;
});

after(async () => {
  for (const id of users) await deleteUser(db, id);
  await client.end();
});

async function newUser() {
  const id = await createUser(db);
  users.push(id);
  return id;
}

test("first goal applies this week and edits are recorded for next week", async () => {
  const userId = await newUser();

  assert.deepEqual(await listWeeklyTrainingGoals(db, userId), []);
  assert.deepEqual(await saveWeeklyTrainingGoal(db, userId, today, 3), {
    effectiveWeek: "2026-11-23",
    days: 3,
  });
  assert.deepEqual(await saveWeeklyTrainingGoal(db, userId, today, 4), {
    effectiveWeek: "2026-11-30",
    days: 4,
  });

  const history = await listWeeklyTrainingGoals(db, userId);
  assert.deepEqual(history, [
    { effectiveWeek: "2026-11-23", days: 3 },
    { effectiveWeek: "2026-11-30", days: 4 },
  ]);

  await saveWeeklyTrainingGoal(db, userId, today, 5);
  assert.deepEqual(await listWeeklyTrainingGoals(db, userId), [
    { effectiveWeek: "2026-11-23", days: 3 },
    { effectiveWeek: "2026-11-30", days: 5 },
  ]);
});

test("weekly goal history is scoped to its owner and cascades on user deletion", async () => {
  const owner = await newUser();
  const other = await newUser();
  await saveWeeklyTrainingGoal(db, owner, today, 3);

  assert.deepEqual(await listWeeklyTrainingGoals(db, other), []);

  await deleteUser(db, owner);
  users.splice(users.indexOf(owner), 1);

  const rows = await db
    .select()
    .from(weeklyTrainingGoals)
    .where(eq(weeklyTrainingGoals.userId, owner));
  assert.equal(rows.length, 0);
});
