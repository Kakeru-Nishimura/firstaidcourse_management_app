import { afterAll, beforeAll, describe, expect, test } from "vitest";
import bcrypt from "bcrypt";
import request from "supertest";
import { randomUUID } from "node:crypto";
import { prisma } from "../../lib/prisma";
import app from "../../app";
import { getCsrfToken } from "../csrf";

describe("PATCH /me/registrations/:id/cancel", async () => {
  const user1Id = randomUUID();
  const user2Id = randomUUID();
  const course1Id = randomUUID();
  const course2Id = randomUUID();
  const registration1Id = randomUUID();
  const registration2Id = randomUUID();
  const registration3Id = randomUUID();
  const notRegistrationId = randomUUID();
  const email1 = `test${user1Id}@example.com`;
  const email2 = `test${user2Id}@example.com`;
  const password = "12345678";

  beforeAll(async () => {
    const passwordHash = await bcrypt.hash(password, 10);

    await prisma.user.createMany({
      data: [
        {
          id: user1Id,
          name: "test1",
          email: email1,
          passwordHash,
          role: "ORGANIZER",
        },
        {
          id: user2Id,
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
          organizerId: user1Id,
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
          organizerId: user2Id,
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
      ],
    });

    await prisma.registration.createMany({
      data: [
        {
          id: registration1Id,
          courseId: course1Id,
          userId: user1Id,
          status: "CONFIRMED",
          attendanceStatus: "UNRECORDED",
          confirmedAt: new Date("2026-11-01T08:00:00+09:00"),
        },
        {
          id: registration2Id,
          courseId: course2Id,
          userId: user1Id,
          status: "CANCELLED",
          attendanceStatus: "UNRECORDED",
          confirmedAt: new Date("2026-11-01T08:00:00+09:00"),
          cancelledAt: new Date("2026-11-01T09:00:00+09:00"),
        },
        {
          id: registration3Id,
          courseId: course1Id,
          userId: user2Id,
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
                in: [registration1Id, registration2Id, registration3Id],
            },
        },
    });

    await prisma.course.deleteMany({
        where: {
            id: {
                in: [course1Id, course2Id],
            },
        },
    });

    await prisma.user.deleteMany({
        where: {
            id: {
                in: [user1Id, user2Id],
            },
        },
    });
  });

  test("status=CANCELLEDに更新成功、200を返す", async () => {
    const agent = request.agent(app);
    const csrfToken = await getCsrfToken(agent);
    const loginResponse = await agent
    .post('/api/auth/login')
    .set("X-CSRF-Token", csrfToken)
    .send({
        email: email1,
        password,
    });

    expect(loginResponse.status).toBe(200);

    const newCsrfToken = await getCsrfToken(agent);
    const response = await agent
    .patch(`/api/me/registrations/${registration1Id}/cancel`)
    .set("X-CSRF-Token", newCsrfToken)
    .send({
        status: "CANCELLED",
    });

    expect(response.status).toBe(200);
    expect(response.body.data).toEqual(
        expect.objectContaining({
            status: "CANCELLED",
        }),
    );

    const find = await prisma.registration.findUnique({
        where: {
            id: registration1Id,
        },
    });

    expect(find?.status).toBe("CANCELLED");
  });

  test("既にキャンセル済みの申し込みID,409を返す", async () => {
    const agent = request.agent(app);
    const csrfToken = await getCsrfToken(agent);
    const loginResponse = await agent
    .post('/api/auth/login')
    .set("X-CSRF-Token", csrfToken)
    .send({
        email: email1,
        password,
    });

    expect(loginResponse.status).toBe(200);

    const newCsrfToken = await getCsrfToken(agent);
    const response = await agent
    .patch(`/api/me/registrations/${registration2Id}/cancel`)
    .set("X-CSRF-Token", newCsrfToken)
    .send({
        status: "CANCELLED",
    });

    expect(response.status).toBe(409);
    expect(response.body).toEqual({
        message: "すでにキャンセル済みです",
    });

    const find = await prisma.registration.findUnique({
        where: {
            id: registration1Id,
        },
    });

    expect(find?.status).toBe("CANCELLED");
  });

  test("存在しない申し込みID、404を返す", async () => {
    const agent = request.agent(app);
    const csrfToken = await getCsrfToken(agent);
    const loginResponse = await agent
    .post('/api/auth/login')
    .set("X-CSRF-Token", csrfToken)
    .send({
        email: email1,
        password,
    });

    expect(loginResponse.status).toBe(200);

    const newCsrfToken = await getCsrfToken(agent);
    const response = await agent
    .patch(`/api/me/registrations/${notRegistrationId}/cancel`)
    .set("X-CSRF-Token", newCsrfToken)
    .send({
        status: "CANCELLED",
    });

    expect(response.status).toBe(404);
    expect(response.body).toEqual({
        message: "申し込みが存在しません",
    });
  });

  test("他人の申し込みID、404を返す", async () => {
    const agent = request.agent(app);
    const csrfToken = await getCsrfToken(agent);
    const loginResponse = await agent
    .post('/api/auth/login')
    .set("X-CSRF-Token", csrfToken)
    .send({
        email: email1,
        password,
    });

    expect(loginResponse.status).toBe(200);

    const newCsrfToken = await getCsrfToken(agent);
    const response = await agent
    .patch(`/api/me/registrations/${registration3Id}/cancel`)
    .set("X-CSRF-Token", newCsrfToken)
    .send({
        status: "CANCELLED",
    });

    expect(response.status).toBe(404);
    expect(response.body).toEqual({
        message: "申し込みが存在しません",
    });
  });

  test("未ログイン、401を返す", async () => {
    const agent = request.agent(app);
    const csrfToken = await getCsrfToken(agent);
    const response = await agent
    .patch(`/api/me/registrations/${registration3Id}/cancel`)
    .set("X-CSRF-Token", csrfToken)
    .send({
        status: "CANCELLED",
    });

    expect(response.status).toBe(401);
    expect(response.body).toEqual({
        message: "loginが必要です",
    });
  });
});
