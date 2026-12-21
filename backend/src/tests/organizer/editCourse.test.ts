import { randomUUID } from "node:crypto";
import { afterAll, beforeAll, describe, expect, test } from "vitest";
import bcrypt from "bcrypt";
import request from "supertest";
import { prisma } from "../../lib/prisma";
import app from "../../app";
import { getCsrfToken } from "../csrf";

describe("POST /organizers/courses/:id/publish", () => {
  const organizerId = randomUUID();
  const otherOrganizerId = randomUUID();
  const courseId = randomUUID();
  const otherCourseId = randomUUID();
  const notCourseId = randomUUID();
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
          status: "DRAFT",
          publishedAt: null,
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
          capacity: 20,
          status: "DRAFT",
          publishedAt: null,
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

  test("status,publishedAtをupdate成功、200返す", async () => {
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

    const newCsrfToken = await getCsrfToken(agent);
    const response = await agent
    .post(
      `/api/organizers/courses/${courseId}/publish`,
    )
    .set("X-CSRF-Token", newCsrfToken);

    expect(response.status).toBe(200);
    expect(response.body.data.status).toEqual("PUBLISHED");
    expect(response.body.data.publishedAt).not.toBeNull();

    const course = await prisma.course.findUnique({
      where: {
        id: courseId,
      },
    });

    expect(course?.status).toBe("PUBLISHED");
    expect(course?.publishedAt).toBeInstanceOf(Date);
  });

  test("公開済みの講習を再公開、409を返す", async () => {
    const agent = request.agent(app);
    const csrfToken = await getCsrfToken(agent);
    const loginResponse = await agent
    .post("/api/auth/login")
    .set("X-CSRF-Token", csrfToken)
    .send({
      email: otherEmail,
      password,
    });

    expect(loginResponse.status).toBe(200);

    const newCsrfToken = await getCsrfToken(agent);
    const editResponse = await agent
    .post(
      `/api/organizers/courses/${otherCourseId}/publish`,
    )
    .set("X-CSRF-Token", newCsrfToken);

    expect(editResponse.status).toBe(200);
    expect(editResponse.body.data.status).toBe("PUBLISHED");

    const new2CsrfToken = await getCsrfToken(agent);
    const response = await agent.post(
        `/api/organizers/courses/${otherCourseId}/publish`
    )
    .set("X-CSRF-Token", new2CsrfToken);

    expect(response.status).toBe(409);
    expect(response.body).toEqual({
        message: "既に公開済みです",
    });
  });

  test("他人の講習を公開、404を返す", async () => {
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
    .post(`/api/organizers/courses/${otherCourseId}/publish`)
    .set("X-CSRF-Token", newCsrfToken);;

    expect(response.status).toBe(404);
    expect(response.body).toEqual({
        message: "講習が存在しません",
    });
  });

  test("存在しない講習で404を返す", async () => {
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
    .post(`/api/organizers/courses/${notCourseId}/publish`)
    .set("X-CSRF-Token", newCsrfToken);

    expect(response.status).toBe(404);
    expect(response.body).toEqual({
        message: "講習が存在しません",
    });
  });
});
