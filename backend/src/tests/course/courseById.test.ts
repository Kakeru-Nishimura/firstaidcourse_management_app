import { randomUUID } from "node:crypto";
import { afterAll, beforeAll, describe, expect, test } from "vitest";
import { prisma } from '../../lib/prisma';
import request from 'supertest';
import app from "../../app";
import bcrypt from 'bcrypt';

describe("GET /course/:id", () => {
    const organizerId = randomUUID();
    const courseId = randomUUID();
    const notCourseId = randomUUID();
    const existCourseId = "123";
    const email = `test${organizerId}@example.com`;
    const password = "12345678";

    beforeAll(async () => {
        const passwordHash = await bcrypt.hash(password, 10);

        await prisma.user.create({
            data: {
                id: organizerId,
                name: "test",
                email,
                passwordHash,
                role: "ORGANIZER",
            },
        });

        await prisma.course.create({
            data: {
                id: courseId,
                organizerId,
                title: "test",
                description: "test",
                venue: "test会場",
                startsAt: new Date("2026-11-01T09:00:00+09:00"),
                endsAt: new Date("2026-11-01T09:30:00+09:00"),
                registrationDeadline: new Date("2026-10-30T09:00:00+09:00"),
                capacity: 20,
                status: "PUBLISHED",
                publishedAt: new Date("2026-11-01T07:00:00+09:00"),
            },
        });
    });

    afterAll(async () => {
        await prisma.course.deleteMany({
            where: {
                id: courseId,
            },
        });

        await prisma.user.deleteMany({
            where: {
                id: organizerId,
            },
        });
    });

    test("courseId指定で成功、200を返す", async () =>{
        const response = await request(app).get(`/api/courses/${courseId}`);

        expect(response.status).toBe(200);
        expect(response.body.data.id).toBe(courseId);
    });

    test("存在しないcourseIdで、404を返す", async () => {
        const response = await request(app).get(`/api/courses/${notCourseId}`);

        expect(response.status).toBe(404);
        expect(response.body).toEqual({
            message: "講習が存在しません",
        });
    });

    test("courseIdの形式が不正、400を返す", async () => {
        const response = await request(app).get(`/api/courses/${existCourseId}`);

        expect(response.status).toBe(400);
        expect(response.body).toEqual({
            message: "講習IDの形式が不正です",
        });
    });
});