import { randomUUID } from "node:crypto";
import { afterAll, beforeAll, describe, expect, test } from "vitest";
import bcrypt from "bcrypt";
import { prisma } from "../../lib/prisma";
import request from "supertest";
import app from "../../app";
import { getCsrfToken } from "../csrf";

describe("GET /organizers/courses/:id", () => {
  const organizerId = randomUUID();
  const otherOrganizerId = randomUUID();
  const otherCourseId = randomUUID();
  const courseId = randomUUID();
  const existCourseId = randomUUID();
  const email = `test${organizerId}@example.com`;
  const otherEmail = `other${otherOrganizerId}@example.com`;
  const password = "12345678";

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
          role: "ORGANIZER",
        },
      ],
    });

    await prisma.course.createMany({
      data: [
        {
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
        {
          id: otherCourseId,
          organizerId: otherOrganizerId,
          title: "otherTest",
          description: "otherTest",
          venue: "otherTest会場",
          startsAt: new Date("2026-11-01T09:00:00+09:00"),
          endsAt: new Date("2026-11-01T09:30:00+09:00"),
          registrationDeadline: new Date("2026-10-30T09:00:00+09:00"),
          capacity: 20,
          status: "PUBLISHED",
          publishedAt: new Date("2026-11-01T07:00:00+09:00"),
        },
      ],
    });
  });

  afterAll(async () => {
    await prisma.course.deleteMany({
      where: {
        id: {
            in: [courseId, otherCourseId],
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

  test("主催者自身の講習の詳細取得に成功、200を返す", async () => {
    const agent = request.agent(app);
    const csrfToken = await getCsrfToken(agent);
    const loginResponse = await agent
    .post("/api/auth/login")
    .set("X-CSRF-Token", csrfToken)
    .send({
      email,
      password,
    });

    expect(loginResponse.status).toBe(200);

    const response = await agent.get(`/api/organizers/courses/${courseId}`);

    expect(response.status).toBe(200);
    expect(response.body.data).toEqual(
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

  test("他人の講習の詳細取得、404を返す", async () => {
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

    const response = await agent.get(`/api/organizers/courses/${otherCourseId}`);

    expect(response.status).toBe(404);
    expect(response.body).toEqual({
        message: "講習が存在しません",
    });
  });

  test("存在しない講習ID、404を返す", async () => {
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

    const response = await agent.get(`/api/organizers/courses/${existCourseId}`);

    expect(response.status).toBe(404);
    expect(response.body).toEqual({
        message: "講習が存在しません",
    });
  });
});
