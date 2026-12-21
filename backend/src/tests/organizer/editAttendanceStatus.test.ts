import { randomUUID } from "node:crypto";
import { afterAll, beforeAll, describe, expect, test } from "vitest";
import request from "supertest";
import bcrypt from "bcrypt";
import { prisma } from "../../lib/prisma";
import app from "../../app";
import { getCsrfToken } from "../csrf";

describe("PATCH /organizers/courses/:id/registrations/:id/attendances", () => {
  const organizer1Id = randomUUID();
  const organizer2Id = randomUUID();
  const organizer3Id = randomUUID();
  const organizer4Id = randomUUID();
  const course1Id = randomUUID();
  const course2Id = randomUUID();
  const course3Id = randomUUID();
  const notCourseId = randomUUID();
  const registration1Id = randomUUID();
  const registration2Id = randomUUID();
  const registration3Id = randomUUID();
  const registration4Id = randomUUID();
  const notRegistrationId = randomUUID();
  const email1 = `test${organizer1Id}@example.com`;
  const email2 = `test${organizer2Id}@example.com`;
  const email3 = `test${organizer3Id}@example.com`;
  const email4 = `test${organizer4Id}@example.com`;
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
        {
          id: organizer3Id,
          name: "test3",
          email: email3,
          passwordHash,
          role: "ORGANIZER",
        },
        {
          id: organizer4Id,
          name: "test4",
          email: email4,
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
          organizerId: organizer2Id,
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
          organizerId: organizer3Id,
          title: "test3",
          description: "test3",
          venue: "tes3",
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
                courseId: course1Id,
                userId: organizer2Id,
                status: "CONFIRMED",
                attendanceStatus: "UNRECORDED",
                confirmedAt: new Date("2026-11-01T08:00:00+09:00"),
            },
            {
                id: registration3Id,
                courseId: course3Id,
                userId: organizer3Id,
                status: "CANCELLED",
                attendanceStatus: "UNRECORDED",
                confirmedAt: new Date("2026-11-01T08:00:00+09:00"),
                cancelledAt: new Date("2026-11-01T08:00:00+09:00"),
            },
            {
                id: registration4Id,
                courseId: course1Id,
                userId: organizer4Id,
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
            courseId: {
                in: [course1Id, course2Id, course3Id],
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
                in: [organizer1Id, organizer2Id, organizer3Id, organizer4Id],
            },
        },
    });
  });

  test("attendanceStatusをPRESENTへ変更、200を返す", async () => {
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
    .patch(`/api/organizers/courses/${course1Id}/registrations/${registration1Id}/attendanceStatus`)
    .set("X-CSRF-Token", newCsrfToken)
    .send({
        attendanceStatus: "PRESENT",
    });

    expect(response.status).toBe(200);
    expect(response.body.data.attendanceStatus).toEqual("PRESENT");

    const find = await prisma.registration.findUnique({
        where: {
            id: registration1Id,
        },
    });

    expect(find?.attendanceStatus).toBe("PRESENT");
  });

  test("attendanceStatusをABSENTへ変更、200を返す", async () => {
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
    .patch(`/api/organizers/courses/${course1Id}/registrations/${registration2Id}/attendanceStatus`)
    .set("X-CSRF-Token", newCsrfToken)
    .send({
        attendanceStatus: "ABSENT",
    });

    expect(response.status).toBe(200);
    expect(response.body.data.attendanceStatus).toEqual("ABSENT");

    const find = await prisma.registration.findUnique({
        where: {
            id: registration2Id,
        },
    });

    expect(find?.attendanceStatus).toBe("ABSENT");
  });

  test("存在しない講習IDで404を返す", async () => {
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
    .patch(`/api/organizers/courses/${notCourseId}/registrations/${registration1Id}/attendanceStatus`)
    .set("X-CSRF-Token", newCsrfToken)
    .send({
        attendanceStatus: "PRESENT",
    });

    expect(response.status).toBe(404);
    expect(response.body).toEqual({
        message: "講習が存在しません",
    });
  });

  test("存在しない申し込みIDで404を返す", async () => {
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
    .patch(`/api/organizers/courses/${course1Id}/registrations/${notRegistrationId}/attendanceStatus`)
    .set("X-CSRF-Token", newCsrfToken)
    .send({
        attendanceStatus: "ABSENT",
    });

    expect(response.status).toBe(404);
    expect(response.body).toEqual({
        message: "申し込みが存在しません",
    });
  });

  test("キャンセル済みで409を返す", async () => {
    const agent = request.agent(app);
    const csrfToken = await getCsrfToken(agent);
    const loginResponse = await agent
    .post('/api/auth/login')
    .set("X-CSRF-Token", csrfToken)
    .send({
        email: email3,
        password,
    });

    expect(loginResponse.status).toBe(200);

    const newCsrfToken = await getCsrfToken(agent);
    const response = await agent
    .patch(`/api/organizers/courses/${course3Id}/registrations/${registration3Id}/attendanceStatus`)
    .set("X-CSRF-Token", newCsrfToken)
    .send({
        attendanceStatus: "PRESENT",
    });

    expect(response.status).toBe(409);
    expect(response.body).toEqual({
        message: "キャンセル済みです",
    });
  });

  test("未ログインで401を返す", async () => {
    const agent = request.agent(app);
    const csrfToken = await getCsrfToken(agent);
    const response = await agent
    .patch(`/api/organizers/courses/${course1Id}/registrations/${registration1Id}/attendanceStatus`)
    .set("X-CSRF-Token", csrfToken)
    .send({
        attendanceStatus: "PRESENT",
    });

    expect(response.status).toBe(401);
    expect(response.body).toEqual({
        message: "loginが必要です",
    });
  });

  test("他人の講習会の申し込みを更新しようとする、404を返す", async () => {
    const agent = request.agent(app);
    const csrfToken = await getCsrfToken(agent);
    const loginResponse = await agent
    .post('/api/auth/login')
    .set("X-CSRF-Token", csrfToken)
    .send({
        email: email2,
        password,
    });

    expect(loginResponse.status).toBe(200);

    const newCsrfToken = await getCsrfToken(agent);
    const response = await agent
    .patch(`/api/organizers/courses/${course1Id}/registrations/${registration4Id}/attendanceStatus`)
    .set("X-CSRF-Token", newCsrfToken)
    .send({
        attendanceStatus: "PRESENT",
    });

    expect(response.status).toBe(404);
    
    const find = await prisma.registration.findUnique({
        where: {
            id: registration4Id,
        },
    });

    expect(find?.attendanceStatus).toBe("UNRECORDED");
  });

  test("不正なattendanceStatusで、400を返す", async () => {
    const agent = request.agent(app);
    const csrfToken = await getCsrfToken(agent);
    const loginResponse = await agent
    .post('/api/auth/login')
    .set("X-CSRF-Token", csrfToken)
    .send({
        email: email4,
        password,
    });

    expect(loginResponse.status).toBe(200);

    const newCsrfToken = await getCsrfToken(agent);
    const response = await agent
    .patch(`/api/organizers/courses/${course1Id}/registrations/${registration4Id}/attendanceStatus`)
    .set("X-CSRF-Token", newCsrfToken)
    .send({
        attendanceStatus: "AAA",
    });

    expect(response.status).toBe(400);

    const find = await prisma.registration.findUnique({
        where: {
            id: registration4Id,
        },
    });

    expect(find?.attendanceStatus).toBe("UNRECORDED");
  });
});
