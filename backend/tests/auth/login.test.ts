import { afterAll, beforeAll, describe, expect, test } from "vitest";
import request from "supertest";
import { randomUUID } from "node:crypto";
import { prisma } from "../../src/lib/prisma";
import app from "../../src/app";
import bcrypt from 'bcrypt';

describe("POST /login", async () => {
  const userId = randomUUID();
  const email = "test@example.com";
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
    const response = await request(app).post("/api/auth/login").send({
      email,
      password: "12345678",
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
    const response = await request(app).post("/api/auth/login").send({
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
    const response = await request(app).post("/api/auth/login").send({
      email: "test123@example.com",
      password: "12345678",
    });

    expect(response.status).toBe(401);
    expect(response.body).toEqual({
        message: "emailまたはpasswordが正しくありません",
    });
    expect(response.headers["set-cookie"]).toBeUndefined();
  });

  test("入力値が不正、400を返す", async () => {
      const response = await request(app).post("/api/auth/login").send({
      password: "12345678",
    });

    expect(response.status).toBe(400);
    expect(response.body).toEqual({
        message: "email、passwordを入力してください",
    });
    expect(response.headers["set-cookie"]).toBeUndefined();
  });
});
