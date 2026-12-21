import { randomUUID } from "node:crypto";
import { afterAll, beforeAll, describe, expect, test } from "vitest";
import bcrypt from "bcrypt";
import request from "supertest";
import { prisma } from "../../lib/prisma";
import app from "../../app";
import { getCsrfToken } from "../csrf";

describe("POST /courses/:id/registrations", () => {
  const userId = randomUUID();
  const email = `test${userId}@example.com`;
  const password = "12345678";
  const course1Id = randomUUID();
  const course2Id = randomUUID();
  const course3Id = randomUUID();
  const course4Id = randomUUID();
  const course5Id = randomUUID();
  const notCourseId = randomUUID();
  const registrationId = randomUUID();
  const registration2Id = randomUUID();

  beforeAll(async () => {
    const passwordHash = await bcrypt.hash(password, 10);

    await prisma.user.create({
      data: {
        id: userId,
        name: "test",
        email,
        passwordHash,
        role: "ORGANIZER",
      },
    });

    await prisma.course.createMany({
      data: [
        {
          id: course1Id,
          organizerId: userId,
          title: "test1",
          description: "test1",
          venue: "test1",
          startsAt: new Date("2030-11-01T09:00:00+09:00"),
          endsAt: new Date("2030-11-01T09:30:00+09:00"),
          registrationDeadline: new Date("2030-11-01T08:00:00+09:00"),
          capacity: 20,
          status: "PUBLISHED",
          publishedAt: new Date("2030-11-01T08:00:00+09:00"),
        },
        {
          id: course2Id,
          organizerId: userId,
          title: "test2",
          description: "test2",
          venue: "test2",
          startsAt: new Date("2030-11-01T09:00:00+09:00"),
          endsAt: new Date("2030-11-01T09:30:00+09:00"),
          registrationDeadline: new Date("2030-11-01T08:00:00+09:00"),
          capacity: 20,
          status: "PUBLISHED",
          publishedAt: new Date("2030-11-01T08:00:00+09:00"),
        },
        {
          id: course3Id,
          organizerId: userId,
          title: "test3",
          description: "test3",
          venue: "test3",
          startsAt: new Date("2030-11-01T09:00:00+09:00"),
          endsAt: new Date("2030-11-01T09:30:00+09:00"),
          registrationDeadline: new Date("2030-11-01T08:00:00+09:00"),
          capacity: 20,
          status: "DRAFT",
          publishedAt: null,
        },
        {
          id: course4Id,
          organizerId: userId,
          title: "test4",
          description: "test4",
          venue: "test4",
          startsAt: new Date("2030-11-01T09:00:00+09:00"),
          endsAt: new Date("2030-11-01T09:30:00+09:00"),
          registrationDeadline: new Date("2025-11-01T08:00:00+09:00"),
          capacity: 20,
          status: "PUBLISHED",
          publishedAt: new Date("2030-11-01T08:00:00+09:00"),
        },
        {
          id: course5Id,
          organizerId: userId,
          title: "test5",
          description: "test5",
          venue: "test5",
          startsAt: new Date("2030-11-01T09:00:00+09:00"),
          endsAt: new Date("2030-11-01T09:30:00+09:00"),
          registrationDeadline: new Date("2030-11-01T08:00:00+09:00"),
          capacity: 1,
          status: "PUBLISHED",
          publishedAt: new Date("2030-11-01T08:00:00+09:00"),
        },
      ],
    });

    await prisma.registration.createMany({
        data: [
            {
                id: registrationId,
                courseId: course2Id,
                userId,
                status: "CONFIRMED",
                attendanceStatus: "UNRECORDED",
                confirmedAt: new Date("2030-11-01T08:00:00+09:00"),
            },
            {
                id: registration2Id,
                courseId: course5Id,
                userId,
                status: "CONFIRMED",
                attendanceStatus: "UNRECORDED",
                confirmedAt: new Date("2030-11-01T08:00:00+09:00"),
            },
        ],
    });
  });

  afterAll(async () => {
    await prisma.registration.deleteMany({
        where: {
            // 各courseIdを使ってtestの中でも申し込みを作成していくから、courseIdでフィルターかけて全部のcourseIdを対象にして削除する
            courseId: {
                in: [course1Id, course2Id, course3Id, course4Id, course5Id],
            },
        },
    });

    await prisma.course.deleteMany({
        where: {
            id: {
                in: [course1Id, course2Id, course3Id, course4Id, course5Id],
            },
        },
    });

    await prisma.user.deleteMany({
        where: {
            id: userId,
        },
    });
  });

  test("申し込み成功、201を返す", async () => {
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
    .post(`/api/courses/${course1Id}/registrations`)
    .set("X-CSRF-Token", newCsrfToken);

    expect(response.status).toBe(201);
    expect(response.body.data).toEqual(
        expect.objectContaining({
            courseId: course1Id,
            userId,
            status: "CONFIRMED",
            attendanceStatus: "UNRECORDED",
        }),
    );

    const find = await prisma.registration.findFirst({
        where: {
            courseId: course1Id,
            userId,
        },
    });

    expect(find).not.toBeNull();
  });

  test("存在しない講習IDで404を返す", async () => {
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
    .post(`/api/courses/${notCourseId}/registrations`)
    .set("X-CSRF-Token", newCsrfToken);

    expect(response.status).toBe(404);
    expect(response.body).toEqual({
        message: "講習が存在しません",
    });
  });

  test("未公開な講習で409を返す", async () => {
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
    .post(`/api/courses/${course3Id}/registrations`)
    .set("X-CSRF-Token", newCsrfToken);

    expect(response.status).toBe(409);
    expect(response.body).toEqual({
        message: "講習が公開されていません",
    });
  });

  test("締め切りが過ぎた講習、409を返す", async () => {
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
    .post(`/api/courses/${course4Id}/registrations`)
    .set("X-CSRF-Token", newCsrfToken);

    expect(response.status).toBe(409);
    expect(response.body).toEqual({
        message: "締め切りが過ぎています",
    });
  });

  test("定員に達している、409を返す", async () => {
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
    .post(`/api/courses/${course5Id}/registrations`)
    .set("X-CSRF-Token", newCsrfToken);

    expect(response.status).toBe(409);
    expect(response.body).toEqual({
        message: "定員数に達しています",
    });
  });

  test("既に申し込み済みで409を返す", async () => {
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
    .post(`/api/courses/${course2Id}/registrations`)
    .set("X-CSRF-Token", newCsrfToken);

    expect(response.status).toBe(409);
    expect(response.body).toEqual({
        message: "もう既に申し込み済みです",
    });
  });
});
