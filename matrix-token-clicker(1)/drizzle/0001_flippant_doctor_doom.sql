CREATE TABLE `adminTracking` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int,
	`sessionId` varchar(64),
	`ipAddress` varchar(45),
	`gpsLatitude` varchar(20),
	`gpsLongitude` varchar(20),
	`userAgent` text,
	`action` varchar(50),
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `adminTracking_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `gameProgress` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int,
	`sessionId` varchar(64),
	`tokens` int NOT NULL DEFAULT 0,
	`level` int NOT NULL DEFAULT 1,
	`multiplier` int NOT NULL DEFAULT 1,
	`totalClicks` int NOT NULL DEFAULT 0,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `gameProgress_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `paymentHistory` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`amount` int NOT NULL,
	`tokensReceived` int NOT NULL,
	`stripePaymentId` varchar(100),
	`status` varchar(20) NOT NULL,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `paymentHistory_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
ALTER TABLE `users` ADD `firstName` varchar(100);--> statement-breakpoint
ALTER TABLE `users` ADD `lastName` varchar(100);--> statement-breakpoint
ALTER TABLE `users` ADD `dateOfBirth` varchar(10);--> statement-breakpoint
ALTER TABLE `users` ADD `country` varchar(100);--> statement-breakpoint
ALTER TABLE `users` ADD `city` varchar(100);--> statement-breakpoint
ALTER TABLE `users` ADD `phoneNumber` varchar(20);--> statement-breakpoint
ALTER TABLE `users` ADD `cardLast4` varchar(4);--> statement-breakpoint
ALTER TABLE `users` ADD `cardBrand` varchar(20);--> statement-breakpoint
ALTER TABLE `users` ADD `stripeCustomerId` varchar(100);