ALTER TABLE "questions" ALTER COLUMN "status" SET DATA TYPE text;--> statement-breakpoint
ALTER TABLE "questions" ALTER COLUMN "status" SET DEFAULT 'unexplored'::text;--> statement-breakpoint
DROP TYPE "public"."question_status";--> statement-breakpoint
CREATE TYPE "public"."question_status" AS ENUM('unexplored', 'resolved');--> statement-breakpoint
UPDATE "questions" SET "status" = 'unexplored' WHERE "status" = 'mulling';--> statement-breakpoint
ALTER TABLE "questions" ALTER COLUMN "status" SET DEFAULT 'unexplored'::"public"."question_status";--> statement-breakpoint
ALTER TABLE "questions" ALTER COLUMN "status" SET DATA TYPE "public"."question_status" USING "status"::"public"."question_status";