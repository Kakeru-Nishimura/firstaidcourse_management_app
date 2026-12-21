import { afterAll, beforeAll, describe, expect, test } from "vitest";
import bcrypt from "bcrypt";
import request from "supertest";
import { randomUUID } from "node:crypto";
import { prisma } from "../../lib/prisma";
import app from "../../app";
import { getCsrfToken } from "../csrf";

describe("GET /organizers/courses/:id/registrations", () => {
  const organizer1Id = randomUUID();
  const organizer2Id = randomUUID();
  const course1Id = randomUUID();
  const course2Id = randomUUID();
  const course3Id = randomUUID();
  const notCourseId = randomUUID();
  const registration1Id = randomUUID();
  const registration2Id = randomUUID();
  const email1 = `test${organizer1Id}@example.com`;
  const email2 = `test${organizer2Id}@example.com`;
  const password = "12345678";

  beforeAll(async () => {
    const passwordHash = await bcrypt.hash(password, 10);

    await prisma.user.createMany({
      data: [
        {
          id: organizer1Id,
          name: "test1",
          email: email1,
          passwordHash,
          role: "ORGANIZER",
        },
        {
          id: organizer2Id,
          name: "test2",
          email: email2,
          passwordHash,
          role: "ORGANIZER",
        },
      ],
    });

    await prisma.course.createMany({
      data: [
        {
          id: course1Id,
          organizerId: organizer1Id,
          title: "test1",
          description: "test1",
          venue: "test1",
          startsAt: new Date("2026-11-01T09:00:00+09:00"),
          endsAt: new Date("2026-11-01T09:30:00+09:00"),
          registrationDeadline: new Date("2026-11-01T08:00:00+09:00"),
          capacity: 20,
          status: "PUBLISHED",
          publishedAt: new Date("2026-11-01T08:00:00+09:00"),
        },
        {
          id: course2Id,
          organizerId: organizer1Id,
          title: "test2",
          description: "test2",
          venue: "test2",
          startsAt: new Date("2026-11-01T09:00:00+09:00"),
          endsAt: new Date("2026-11-01T09:30:00+09:00"),
          registrationDeadline: new Date("2026-11-01T08:00:00+09:00"),
          capacity: 20,
          status: "PUBLISHED",
          publishedAt: new Date("2026-11-01T08:00:00+09:00"),
        },
        {
          id: course3Id,
          organizerId: organizer2Id,
          title: "test3",
          description: "test3",
          venue: "test3",
          startsAt: new Date("2026-11-01T09:00:00+09:00"),
          endsAt: new Date("2026-11-01T09:30:00+09:00"),
          registrationDeadline: new Date("2026-11-01T08:00:00+09:00"),
          capacity: 20,
          status: "PUBLISHED",
          publishedAt: new Date("2026-11-01T08:00:00+09:00"),
        },
      ],
    });

    await prisma.registration.createMany({
      data: [
        {
          id: registration1Id,
          courseId: course1Id,
          userId: organizer1Id,
          status: "CONFIRMED",
          attendanceStatus: "UNRECORDED",
          confirmedAt: new Date("2026-11-01T08:00:00+09:00"),
        },
        {
          id: registration2Id,
          courseId: course3Id,
          userId: organizer2Id,
          status: "CONFIRMED",
          attendanceStatus: "UNRECORDED",
          confirmedAt: new Date("2026-11-01T08:00:00+09:00"),
        },
      ],
    });
  });

  afterAll(async () => {
    await prisma.registration.deleteMany({
      where: {
        id: {
          in: [registration1Id, registration2Id],
        },
      },
    });

    await prisma.course.deleteMany({
      where: {
        id: {
          in: [course1Id, course2Id, course3Id],
        },
      },
    });

    await prisma.user.deleteMany({
      where: {
        id: {
          in: [organizer1Id, organizer2Id],
        },
      },
    });
  });

  test("主催者の講習に対する申し込み一覧取得成功、200を返す", async () => {
    const agent = request.agent(app);
    const csrfToken = await getCsrfToken(agent);
    const loginResponse = await agent
    .post("/api/auth/login")
    .set("X-CSRF-Token", csrfToken)
    .send({
      email: email1,
      password,
    });

    expect(loginResponse.status).toBe(200);

    const response = await agent.get(
      `/api/organizers/courses/${course1Id}/registrations`,
    );

    expect(response.status).toBe(200);
    expect(response.body.data).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          id: registration1Id,
          courseId: course1Id,
          userId: organizer1Id,
          status: "CONFIRMED",
          attendanceStatus: "UNRECORDED",
        }),
      ]),
    );
  });

  test("主催者の講習が1件もなくても空配列を取り出し200を返す", async () => {
    const agent = request.agent(app);
    const csrfToken = await getCsrfToken(agent);
    const loginResponse = await agent
    .post("/api/auth/login")
    .set("X-CSRF-Token", csrfToken)
    .send({
      email: email1,
      password,
    });

    expect(loginResponse.status).toBe(200);

    const response = await agent.get(
      `/api/organizers/courses/${course2Id}/registrations`,
    );

    expect(response.status).toBe(200);
    expect(response.body.data).toEqual([]);
  });

  test("存在しない講習、404を返す", async () => {
    const agent = request.agent(app);
    const csrfToken = await getCsrfToken(agent);
    const loginResponse = await agent
    .post("/api/auth/login")
    .set("X-CSRF-Token", csrfToken)
    .send({
      email: email1,
      password,
    });

    expect(loginResponse.status).toBe(200);

    const response = await agent.get(
      `/api/organizers/courses/${notCourseId}/registrations`,
    );

    expect(response.status).toBe(404);
    expect(response.body).toEqual({
        message: "講習が存在しません",
    });
  });

  test("他人の講習、404を返す", async () => {
    const agent = request.agent(app);
    const csrfToken = await getCsrfToken(agent);
    const loginResponse = await agent
    .post("/api/auth/login")
    .set("X-CSRF-Token", csrfToken)
    .send({
      email: email1,
      password,
    });

    expect(loginResponse.status).toBe(200);

    const response = await agent.get(
      `/api/organizers/courses/${course3Id}/registrations`,
    );

    expect(response.status).toBe(404);
    expect(response.body).toEqual({
        message: "講習が存在しません",
    });
  });

  test("未ログインで400を返す", async () => {
    const response = await request(app).get(`/api/organizers/courses/${course1Id}/registrations`);

    expect(response.status).toBe(401);
    expect(response.body).toEqual({
        message: "loginが必要です",
    });
  });
});
