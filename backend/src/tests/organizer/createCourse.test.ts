import { randomUUID } from "node:crypto";
import { afterAll, beforeAll, describe, expect, test } from "vitest";
import bcrypt from "bcrypt";
import { prisma } from "../../lib/prisma";
import request from 'supertest';
import app from "../../app";
import { getCsrfToken } from "../csrf";

describe("POST /organizers/courses", () => {
  const organizerId = randomUUID();
  const otherOrganizerId = randomUUID();
  const email = `test${organizerId}@example.com`;
  const otherEmail = `test${otherOrganizerId}@example.com`;
  const password = "12345678";

  const validCourse = {
    title: "test",
    description: "test",
    venue: "test",
    startsAt: new Date("2026-11-01T09:00:00+09:00"),
    endsAt: new Date("2026-11-01T09:30:00+09:00"),
    registrationDeadline: new Date("2026-11-01T08:00:00+09:00"),
    capacity: 20,
    status: "DRAFT",
    publishedAt: null,
  };

  beforeAll(async () => {
    const passwordHash = await bcrypt.hash(password, 10);

    await prisma.user.createMany({
      data: [
        {
          id: organizerId,
          name: "test",
          email,
          passwordHash,
          role: "ORGANIZER",
        },
        {
          id: otherOrganizerId,
          name: "otherName",
          email: otherEmail,
          passwordHash,
          role: "ATTENDEE",
        },
      ],
    });
  });

  afterAll(async () => {
    await prisma.course.deleteMany({
        where: {
            organizerId: {
                in: [organizerId, otherOrganizerId],
            },
        },
    });

    await prisma.user.deleteMany({
        where: {
            id: {
                in: [organizerId, otherOrganizerId],
            },
        },
    });
  });

  test("講習作成成功、201を返す", async () => {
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

    const newCsrfToken = await getCsrfToken(agent);
    const response = await agent
    .post('/api/organizers/courses')
    .set("X-CSRF-Token", newCsrfToken)
    .send(validCourse);

    expect(response.status).toBe(201);
    expect(response.body.data).toEqual(
        expect.objectContaining({
            organizerId,
            title: validCourse.title,
            status: "DRAFT",
            publishedAt: null,
        }),
    );

    const createCourse = await prisma.course.findUnique({
        where: {
            id: response.body.data.id,
        },
    });

    expect(createCourse).toEqual(
        expect.objectContaining({
            organizerId,
            status: "DRAFT",
            publishedAt: null,
        }),
    );
  });

  test("未ログインで401を返す", async () => {
    const agent = request.agent(app);
    const csrfToken = await getCsrfToken(agent);
    const response = await agent
    .post('/api/organizers/courses')
    .set("X-CSRF-Token", csrfToken)
    .send(validCourse);

    expect(response.status).toBe(401);
    expect(response.body).toEqual({
        message: "loginが必要です",
    });
  });

  test("入力値が不正で400を返す", async () => {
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

    const newCsrfToken = await getCsrfToken(agent);
    const response = await agent
    .post('/api/organizers/courses')
    .set("X-CSRF-Token", newCsrfToken)
    .send({
        ...validCourse,
        capacity: 0,
    });

    expect(response.status).toBe(400);
    expect(response.body).toEqual({
        message: "入力が正しくありません",
    });
  });

  test("role=ATTENDEEで権限なく403を返す", async () => {
    const agent = request.agent(app);
    const csrfToken = await getCsrfToken(agent);
    const loginResponse = await agent
    .post('/api/auth/login')
    .set("X-CSRF-Token", csrfToken)
    .send({
        email: otherEmail,
        password,
    });

    expect(loginResponse.status).toBe(200);

    const newCsrfToken = await getCsrfToken(agent);
    const response = await agent
    .post('/api/organizers/courses')
    .set("X-CSRF-Token", newCsrfToken)
    .send(validCourse);

    expect(response.status).toBe(403);
    expect(response.body).toEqual({
        message: "ORGANIZER権限がありません",
    });
  });
});
