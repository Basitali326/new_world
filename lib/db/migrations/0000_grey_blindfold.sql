CREATE TABLE `dispatch_applications` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`clerk_user_id` text NOT NULL,
	`email` text NOT NULL,
	`business_name` text NOT NULL,
	`contact_name` text NOT NULL,
	`phone` text NOT NULL,
	`operating_state` text NOT NULL,
	`dot_number` text,
	`mc_number` text,
	`equipment_type` text NOT NULL,
	`preferred_lanes` text NOT NULL,
	`service_needs` text NOT NULL,
	`status` text DEFAULT 'submitted' NOT NULL,
	`application_consent_at` integer NOT NULL,
	`application_consent_version` text NOT NULL,
	`safety_acknowledged_at` integer NOT NULL,
	`safety_acknowledgment_version` text NOT NULL,
	`staff_note` text,
	`reviewed_by_user_id` text,
	`reviewed_at` integer,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL
);
--> statement-breakpoint
CREATE INDEX `dispatch_applications_user_created_idx` ON `dispatch_applications` (`clerk_user_id`,`created_at`);--> statement-breakpoint
CREATE INDEX `dispatch_applications_status_created_idx` ON `dispatch_applications` (`status`,`created_at`);--> statement-breakpoint
CREATE TABLE `sms_consents` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`name` text NOT NULL,
	`email` text NOT NULL,
	`phone` text NOT NULL,
	`source` text NOT NULL,
	`purpose` text NOT NULL,
	`consent_version` text NOT NULL,
	`consent_text` text NOT NULL,
	`clerk_user_id` text,
	`application_id` integer,
	`consented_at` integer NOT NULL
);
--> statement-breakpoint
CREATE INDEX `sms_consents_phone_consented_idx` ON `sms_consents` (`phone`,`consented_at`);--> statement-breakpoint
CREATE INDEX `sms_consents_application_idx` ON `sms_consents` (`application_id`);