/*
  Warnings:

  - You are about to drop the column `attendance_marked_at` on the `registrations` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "registrations" DROP COLUMN "attendance_marked_at";

-- RenameIndex
ALTER INDEX "courses_id_status_start_at_ends_at_idx" RENAME TO "courses_id_status_starts_at_ends_at_idx";
