CREATE TABLE "weekly_training_goals" (
	"user_id" text NOT NULL,
	"effective_week" date NOT NULL,
	"days" integer NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "weekly_training_goals_pk" PRIMARY KEY("user_id","effective_week"),
	CONSTRAINT "weekly_training_goals_days_check" CHECK ("weekly_training_goals"."days" >= 1 and "weekly_training_goals"."days" <= 7)
);
--> statement-breakpoint
ALTER TABLE "weekly_training_goals" ADD CONSTRAINT "weekly_training_goals_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;