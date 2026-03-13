DROP INDEX `jobs_upwork_id_unique`;--> statement-breakpoint
ALTER TABLE `jobs` ADD `external_id` text NOT NULL;--> statement-breakpoint
ALTER TABLE `jobs` ADD `platform` text NOT NULL;--> statement-breakpoint
CREATE UNIQUE INDEX `jobs_external_id_unique` ON `jobs` (`external_id`);--> statement-breakpoint
ALTER TABLE `jobs` DROP COLUMN `upwork_id`;--> statement-breakpoint
ALTER TABLE `users` ADD `provider_credentials` text;--> statement-breakpoint
ALTER TABLE `users` DROP COLUMN `upwork_token`;