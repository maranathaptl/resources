DROP POLICY "Enable insert for authenticated users only" ON "dev-lyrics" CASCADE;--> statement-breakpoint
DROP POLICY "Enable read access for all users" ON "dev-lyrics" CASCADE;--> statement-breakpoint
DROP TABLE "dev-lyrics" CASCADE;--> statement-breakpoint
-- ALTER TABLE "sheet_music" ALTER COLUMN "id" SET MAXVALUE 9223372036854776000;--> statement-breakpoint
-- ALTER TABLE "choreography" ALTER COLUMN "id" SET MAXVALUE 9223372036854776000;--> statement-breakpoint
-- ALTER TABLE "songs" ALTER COLUMN "id" SET MAXVALUE 9223372036854776000;--> statement-breakpoint
-- ALTER TABLE "lyrics" ALTER COLUMN "id" SET MAXVALUE 9223372036854776000;--> statement-breakpoint
-- ALTER TABLE "references" ALTER COLUMN "id" SET MAXVALUE 9223372036854776000;--> statement-breakpoint
-- ALTER TABLE "resources_links" ALTER COLUMN "id" SET MAXVALUE 9223372036854776000;