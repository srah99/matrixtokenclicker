CREATE TABLE `leaderboard` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int,
	`sessionId` varchar(64),
	`playerName` varchar(255) NOT NULL,
	`tokens` int NOT NULL DEFAULT 0,
	`likes` int NOT NULL DEFAULT 0,
	`level` int NOT NULL DEFAULT 1,
	`multiplier` int NOT NULL DEFAULT 1,
	`totalClicks` int NOT NULL DEFAULT 0,
	`theme` enum('matrix','luckycat') NOT NULL DEFAULT 'matrix',
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `leaderboard_id` PRIMARY KEY(`id`)
);
