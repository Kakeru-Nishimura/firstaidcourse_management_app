-- CreateEnum
CREATE TYPE "User_role" AS ENUM ('ORGANIZER', 'ATTENDEE');

-- CreateEnum
CREATE TYPE "Course_status" AS ENUM ('DRAFT', 'PUBLISHED');

-- CreateEnum
CREATE TYPE "Registration_status" AS ENUM ('CONFIRMED', 'CANCELLED');

-- CreateEnum
CREATE TYPE "Attendance_status" AS ENUM ('UNRECORDED', 'PRESENT', 'ABSENT');

-- CreateTable
CREATE TABLE "users" (
    "id" UUID NOT NULL,
    "email" TEXT NOT NULL,
    "name" VARCHAR(80) NOT NULL,
    "password_hash" TEXT NOT NULL,
    "role" "User_role" NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "users_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "courses" (
    "id" UUID NOT NULL,
    "organizerId" UUID NOT NULL,
    "title" VARCHAR(100) NOT NULL,
    "description" VARCHAR(2000) NOT NULL,
    "venue" VARCHAR(100) NOT NULL,
    "starts_at" TIMESTAMP(3) NOT NULL,
    "ends_at" TIMESTAMP(3) NOT NULL,
    "registration_deadline" TIMESTAMP(3) NOT NULL,
    "capacity" INTEGER NOT NULL,
    "status" "Course_status" NOT NULL,
    "published_at" TIMESTAMP(3) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "courses_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "registrations" (
    "id" UUID NOT NULL,
    "course_id" UUID NOT NULL,
    "user_id" UUID NOT NULL,
    "status" "Registration_status" NOT NULL,
    "attendance_status" "Attendance_status" NOT NULL,
    "confirmed_at" TIMESTAMP(3) NOT NULL,
    "cancelled_at" TIMESTAMP(3),
    "attendance_marked_at" TIMESTAMP(3),
    "created_at" TIMESTAMP(3) NOT NULL,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "registrations_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "users_email_key" ON "users"("email");

-- CreateIndex
CREATE INDEX "courses_id_status_start_at_ends_at_idx" ON "courses"("id", "status", "starts_at", "ends_at");

-- CreateIndex
CREATE INDEX "registrations_id_user_id_confirmed_at_idx" ON "registrations"("id", "user_id", "confirmed_at");

-- CreateIndex
CREATE UNIQUE INDEX "registrations_course_id_user_id_key" ON "registrations"("course_id", "user_id");

-- AddForeignKey
ALTER TABLE "courses" ADD CONSTRAINT "courses_organizerId_fkey" FOREIGN KEY ("organizerId") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "registrations" ADD CONSTRAINT "registrations_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "registrations" ADD CONSTRAINT "registrations_course_id_fkey" FOREIGN KEY ("course_id") REFERENCES "courses"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- users name 1 <= 80 入力する名前を1文字以上の制約
ALTER TABLE "users" ADD CONSTRAINT "user_name_check" CHECK (char_length("name") >= 1);

-- courses title 1 <= 100 講習タイトルを１文字以上制約、最大数はvarcharで指定
ALTER TABLE "courses" ADD CONSTRAINT "courses_title_check" CHECK (char_length("title") >= 1);

-- courses description 1 <= 2000 講習内容１文字以上制約、最大数はvarchar
ALTER TABLE "courses" ADD CONSTRAINT "courses_description_check" CHECK (char_length("description") >= 1);

-- courses venue 1 <= 100　 講習会場１文字以上制約、最大数はvarcharで指定
ALTER TABLE "courses" ADD CONSTRAINT "courses_venue_check" CHECK (char_length("venue") >= 1);

-- course capacity 1 <= 100 integer 講習募集人数１人以上１００人まで制約
ALTER TABLE "courses" ADD CONSTRAINT "courses_capacity_check" CHECK ("capacity" >= 1 AND "capacity" <= 100);

-- courses starts_at < ends_at timestamp 講習開始時間は終了時間よりも小さい制約
ALTER TABLE "courses" ADD CONSTRAINT "courses_startsAt_and_endsAt_check" CHECK ("ends_at" > "starts_at");

-- courses registration_deadline < starts_at timestamp 講習申込締め切り日時は、講習開始日時よりも小さい制約
ALTER TABLE "courses" ADD CONSTRAINT "courses_starts_at_and_registration_deadline_check" CHECK ("starts_at" > "registration_deadline");

-- registrations statusが confirmed = cancelled_at = null , statusが cancelled = cancelled_at = is not null 制約指定
ALTER TABLE "registrations" ADD CONSTRAINT "registrations_status_cancelledAt_check" CHECK (("status" = 'CONFIRMED' AND "cancelled_at" IS NULL) OR ("status" = 'CANCELLED' AND "cancelled_at" IS NOT NULL));

-- registration attendance_statusが UNRECORDED = updated_at = null , attendance_status = PRESENT/ABSENT = updated_at = is not null
ALTER TABLE "registrations" ADD CONSTRAINT "registrations_attendanceStatus_updatedAt_check" CHECK (("attendance_status" = 'UNRECORDED' AND "updated_at" IS NULL) OR ("attendance_status" = 'PRESENT' AND "updated_at" IS NOT NULL) OR ("attendance_status" = 'ABSENT' AND "updated_at" IS NOT NULL));
