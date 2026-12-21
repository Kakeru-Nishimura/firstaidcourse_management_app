import { afterAll, beforeAll, describe, expect, test } from "vitest";
import bcrypt from "bcrypt";
import request from "supertest";
import { randomUUID } from "node:crypto";
import { prisma } from "../../lib/prisma";
import app from "../../app";
import { getCsrfToken } from "../csrf";

describe("GET /api/me/registrations", () => {
  const user1Id = randomUUID();
  const user2Id = randomUUID();
  const course1Id = randomUUID();
  const course2Id = randomUUID();
  const registration1Id = randomUUID();
  const registration2Id = randomUUID();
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
          organizerId: user1Id,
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
          cancelledAt: new Date("2026-11-01T08:00:00+10:00"),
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

  test("自分の申し込み一覧を取得する、200を返す", async () => {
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

    const newCsrfToken = await getCsrfToken(agent);
    const response = await agent
    .get("/api/me/registrations")
    .set("X-CSRF-Token", newCsrfToken);

    expect(response.status).toBe(200);
    expect(response.body.data).toHaveLength(2);
    expect(response.body.data[0].userId).toBe(user1Id);
    expect(response.body.data[1].userId).toBe(user1Id);
  });

  test("自分の申し込みがなくてもから配列を取得でき、200を返す", async () => {
    const agent = request.agent(app);
    const csrfToken = await getCsrfToken(agent);
    const loginResponse = await agent
    .post("/api/auth/login")
    .set("X-CSRF-Token", csrfToken)
    .send({
      email: email2,
      password,
    });

    expect(loginResponse.status).toBe(200);

    const newCsrfToken = await getCsrfToken(agent);
    const response = await agent
    .get("/api/me/registrations")
    .set("X-CSRF-Token", newCsrfToken);

    expect(response.status).toBe(200);
    expect(response.body.data).toEqual([]);
  });

  test("自分の申し込みキャンセル済みも含むを取得する、200を返す", async () => {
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

    const response = await agent.get("/api/me/registrations");

    expect(response.status).toBe(200);
    expect(response.body.data).toHaveLength(2);
    expect(response.body.data[0].status).toBe("CONFIRMED");
    expect(response.body.data[1].status).toBe("CANCELLED");
  });

  test("未ログインで401を返す", async () => {
    const response = await request(app).get('/api/me/registrations');

    expect(response.status).toBe(401);
    expect(response.body).toEqual({
        message: "loginが必要です",
    });
  });
});
