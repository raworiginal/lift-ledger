CREATE TABLE "routine_exercise_alternatives" (
	"routine_exercise_id" uuid NOT NULL,
	"exercise_id" text NOT NULL,
	"position" integer NOT NULL
);
--> statement-breakpoint
CREATE TABLE "routine_exercises" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"routine_id" uuid NOT NULL,
	"exercise_id" text NOT NULL,
	"position" integer NOT NULL
);
--> statement-breakpoint
CREATE TABLE "routines" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" text NOT NULL,
	"title" varchar(80) NOT NULL,
	"focus" varchar(50) NOT NULL
);
--> statement-breakpoint
ALTER TABLE "workouts" ADD COLUMN "routine_id" uuid;
--> statement-breakpoint
ALTER TABLE "routine_exercise_alternatives" ADD CONSTRAINT "routine_exercise_alternatives_routine_exercise_id_routine_exercises_id_fk" FOREIGN KEY ("routine_exercise_id") REFERENCES "public"."routine_exercises"("id") ON DELETE cascade ON UPDATE no action;
--> statement-breakpoint
ALTER TABLE "routine_exercise_alternatives" ADD CONSTRAINT "routine_exercise_alternatives_exercise_id_exercises_id_fk" FOREIGN KEY ("exercise_id") REFERENCES "public"."exercises"("id") ON DELETE restrict ON UPDATE no action;
--> statement-breakpoint
ALTER TABLE "routine_exercises" ADD CONSTRAINT "routine_exercises_routine_id_routines_id_fk" FOREIGN KEY ("routine_id") REFERENCES "public"."routines"("id") ON DELETE cascade ON UPDATE no action;
--> statement-breakpoint
ALTER TABLE "routine_exercises" ADD CONSTRAINT "routine_exercises_exercise_id_exercises_id_fk" FOREIGN KEY ("exercise_id") REFERENCES "public"."exercises"("id") ON DELETE restrict ON UPDATE no action;
--> statement-breakpoint
ALTER TABLE "routines" ADD CONSTRAINT "routines_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;
--> statement-breakpoint
CREATE INDEX "routine_exercise_alternatives_parent_idx" ON "routine_exercise_alternatives" USING btree ("routine_exercise_id","position");
--> statement-breakpoint
CREATE INDEX "routine_exercises_routine_position_idx" ON "routine_exercises" USING btree ("routine_id","position");
--> statement-breakpoint
CREATE INDEX "routines_user_idx" ON "routines" USING btree ("user_id");
--> statement-breakpoint
ALTER TABLE "workouts" ADD CONSTRAINT "workouts_routine_id_routines_id_fk" FOREIGN KEY ("routine_id") REFERENCES "public"."routines"("id") ON DELETE set null ON UPDATE no action;
--> statement-breakpoint
ALTER TABLE "workout_exercises" ADD COLUMN "routine_exercise_id" uuid;
--> statement-breakpoint
ALTER TABLE "workout_exercises" ADD CONSTRAINT "workout_exercises_routine_exercise_id_routine_exercises_id_fk" FOREIGN KEY ("routine_exercise_id") REFERENCES "public"."routine_exercises"("id") ON DELETE set null ON UPDATE no action;
