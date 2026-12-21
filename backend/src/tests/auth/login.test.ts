import { afterAll, beforeAll, describe, expect, test } from "vitest";
import request from "supertest";
import { randomUUID } from "node:crypto";
import { prisma } from "../../lib/prisma";
import app from "../../app";
import bcrypt from 'bcrypt';
import { getCsrfToken } from "../csrf";

describe("POST /login", async () => {
  const userId = randomUUID();
  const email = `test${userId}@example.com`;
  const password = "12345678";
  const passwordHash = await bcrypt.hash(password, 10); 

  beforeAll(async () => {
    await prisma.user.create({
      data: {
        id: userId,
        name: "test",
        email,
        passwordHash,
        role: "ATTENDEE",
      },
    });
  });

  afterAll(async () => {
    await prisma.user.deleteMany({
      where: {
        id: userId,
      },
    });
  });

  test("ログイン成功", async () => {
    const agent = request.agent(app);
    const csrfToken = await getCsrfToken(agent);
    const response = await agent
    .post("/api/auth/login")
    .set("X-CSRF-Token", csrfToken)
    .send({
      email,
      password,
    });

    expect(response.status).toBe(200);
    expect(response.body.data).toEqual(
      expect.objectContaining({
        id: userId,
        name: "test",
        role: "ATTENDEE",
      }),
    );
    expect(response.headers["set-cookie"]).toBeDefined();
  });

  test("password間違い、401返す", async () => {
    const agent = request.agent(app);
    const csrfToken = await getCsrfToken(agent);
    const response = await agent
    .post("/api/auth/login")
    .set("X-CSRF-Token", csrfToken)
    .send({
      email,
      password: "1234567",
    });

    expect(response.status).toBe(401);
    expect(response.body).toEqual({
        message: "emailまたはpasswordが正しくありません",
    });
    expect(response.headers["set-cookie"]).toBeUndefined();
  });

  test("email間違い、401返す", async () => {
    const agent = request.agent(app);
    const csrfToken = await getCsrfToken(agent);
    const response = await agent
    .post("/api/auth/login")
    .set("X-CSRF-Token", csrfToken)
    .send({
      email: "test123@example.com",
      password,
    });

    expect(response.status).toBe(401);
    expect(response.body).toEqual({
        message: "emailまたはpasswordが正しくありません",
    });
    expect(response.headers["set-cookie"]).toBeUndefined();
  });

  test("入力値が不正、400を返す", async () => {
    const agent = request.agent(app);
    const csrfToken = await getCsrfToken(agent);
    const response = await agent
    .post("/api/auth/login")
    .set("X-CSRF-Token", csrfToken)
    .send({
      password,
    });

    expect(response.status).toBe(400);
    expect(response.body).toEqual({
        message: "email、passwordを入力してください",
    });
    expect(response.headers["set-cookie"]).toBeUndefined();
  });
});
