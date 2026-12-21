import { randomUUID } from "node:crypto";
import { afterAll, beforeAll, describe, expect, test } from "vitest";
import { prisma } from "../../lib/prisma";
import bcrypt from 'bcrypt';
import request from 'supertest';
import app from "../../app";
import { getCsrfToken } from "../csrf";

describe("GET /organizers/courses", () => {
    const organizerId = randomUUID();
    const courseId = randomUUID();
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

    test("organizerが自分の講習一覧取得成功、200返す", async () =>{
        const agent = request.agent(app);
        const csrfToken = await getCsrfToken(agent);
        const loginResponse = await agent
        .post('/api/auth/login')
        .set("X-CSRF-Token", csrfToken)
        .send({
            email,
            password,
        });

        expect(loginResponse.status).toBe(200);

        const response = await agent.get('/api/organizers/courses');

        expect(response.status).toBe(200);
        expect(response.body.data[0]).toEqual(
            expect.objectContaining({
                id: courseId,
                organizerId,
                title: "test",
                venue: "test会場",
                capacity: 20,
                status: "PUBLISHED",
            }),
        );
    });

    test("取得講習がゼロでも成功、200を返す", async () =>{
        const agent = request.agent(app);
        const csrfToken = await getCsrfToken(agent);
        const loginResponse = await agent
        .post('/api/auth/login')
        .set("X-CSRF-Token", csrfToken)
        .send({
            email,
            password,
        });

        expect(loginResponse.status).toBe(200);

        await prisma.course.deleteMany({
            where: { id: courseId },
        });

        const response = await agent.get('/api/organizers/courses');

        expect(response.status).toBe(200);
        expect(response.body.data).toEqual(
            expect.arrayContaining([]),
        );
    });

    test("未ログインで401を返す", async () => {
        const response = await request(app).get('/api/organizers/courses');

        expect(response.status).toBe(401);
        expect(response.body).toEqual({
            message: "loginが必要です",
        });
    });

    test("ORGANIZER認可がなく403を返す", async () => {
        const agent = request.agent(app);
        const csrfToken = await getCsrfToken(agent);
        const loginResponse = await agent
        .post('/api/auth/login')
        .set("X-CSRF-Token", csrfToken)
        .send({
            email,
            password,
        });

        expect(loginResponse.status).toBe(200);

        await prisma.user.update({
            where: {
                id: organizerId,
            },
            data: {
                role: "ATTENDEE",
            },
        });

        const response = await agent.get('/api/organizers/courses');

        expect(response.status).toBe(403);
        expect(response.body).toEqual({
            message: "ORGANIZER権限がありません",
        });
    });
});