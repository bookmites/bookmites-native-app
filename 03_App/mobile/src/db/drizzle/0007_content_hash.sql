ALTER TABLE `books` ADD `content_hash` text;--> statement-breakpoint
CREATE INDEX `books_content_hash_idx` ON `books` (`content_hash`);