import { afterAll, beforeAll, describe, expect, test } from "vitest";
import bcrypt from "bcrypt";
import request from "supertest";
import { randomUUID } from "node:crypto";
import { prisma } from "../../lib/prisma";
import app from "../../app";
import { getCsrfToken } from "../csrf";

describe("DELETE /organizers/courses/:id", () => {
    
  const organizerId = randomUUID();
  const otherOrganizerId = randomUUID();
  const courseId = randomUUID();
  const otherCourseId = randomUUID();
  const notCourseId = randomUUID();
  const registrationId = randomUUID();
  const email = `test${organizerId}@example.com`;
  const otherEmail = `test${otherOrganizerId}@example.com`;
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
          name: "TEST",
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
          venue: "test",
          startsAt: new Date("2026-11-01T09:00:00+09:00"),
          endsAt: new Date("2026-11-01T09:30:00+09:00"),
          registrationDeadline: new Date("2026-11-01T08:00:00+09:00"),
          capacity: 20,
          status: "PUBLISHED",
          publishedAt: new Date("2026-11-01T07:00:00+09:00"),
        },
        {
          id: otherCourseId,
          organizerId: otherOrganizerId,
          title: "TEST",
          description: "TEST",
          venue: "TEST",
          startsAt: new Date("2026-11-01T09:00:00+09:00"),
          endsAt: new Date("2026-11-01T09:30:00+09:00"),
          registrationDeadline: new Date("2026-11-01T08:00:00+09:00"),
          capacity: 30,
          status: "PUBLISHED",
          publishedAt: new Date("2026-11-01T07:00:00+09:00"),
        },
      ],
    });

    await prisma.registration.create({
        data: {
            id: registrationId,
            courseId: otherCourseId,
            userId: otherOrganizerId,
            status: "CONFIRMED",
            attendanceStatus: "PRESENT",
            confirmedAt: new Date("2026-10-30T06:00:00+09:00"),
        },
    });
  });
  
  afterAll(async () => {
    await prisma.registration.deleteMany({
        where: {
            id: registrationId,
        },
    });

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

  test("申込者はいない講習削除成功、204を返す", async () => {
    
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
    .delete(`/api/organizers/courses/${courseId}`)
    .set("X-CSRF-Token", newCsrfToken);
    
    expect(response.status).toBe(204);
    
    const deleteCourse = await prisma.course.findUnique({
        where: {
            id: courseId,
            organizerId,
        },
        select: {
            id: true,
        },
    });
    
    expect(deleteCourse).toBeNull();
  });

  test("申し込みが存在する講習のため409を返す", async () => {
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
    .delete(`/api/organizers/courses/${otherCourseId}`)
    .set("X-CSRF-Token", newCsrfToken);

    expect(response.status).toBe(409);
    expect(response.body).toEqual({
        message: "申し込みがある講習は削除できません",
    });
  });

  test("他人の講習を削除できない、404返す", async () => {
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
    .delete(`/api/organizers/courses/${otherCourseId}`)
    .set("X-CSRF-Token", newCsrfToken);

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

    const newCsrfToken = await getCsrfToken(agent);
    const response = await agent
    .delete(`/api/organizers/courses/${notCourseId}`)
    .set("X-CSRF-Token", newCsrfToken);

    expect(response.status).toBe(404);
    expect(response.body).toEqual({
        message: "講習が存在しません",
    });
  });

  test("未ログイン、401を返す", async () => {
    const agent = request.agent(app);
    const csrfToken = await getCsrfToken(agent);
    const response = await agent
    .delete(`/api/organizers/courses/${courseId}`)
    .set("X-CSRF-Token", csrfToken);

    expect(response.status).toBe(401);
    expect(response.body).toEqual({
        message: "loginが必要です",
    });
  });

  test("ORGANIZER権限がなく、403を返す", async () => {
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

    const user = await prisma.user.update({
        where: {
            id: organizerId,
        },
        data: {
            role: "ATTENDEE",
        },
    });

    const newCsrfToken = await getCsrfToken(agent);
    const response = await agent
    .delete(`/api/organizers/courses/${courseId}`)
    .set("X-CSRF-Token", newCsrfToken);

    expect(response.status).toBe(403);
    expect(response.body).toEqual({
        message: "ORGANIZER権限がありません",
    });
  });
});
