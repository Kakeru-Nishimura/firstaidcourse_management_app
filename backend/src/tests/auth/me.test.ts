import { afterAll, beforeAll, describe, expect, test } from "vitest";
import { prisma } from "../../lib/prisma";
import { randomUUID } from "node:crypto";
import bcrypt from "bcrypt";
import request from "supertest";
import app from "../../app";
import { getCsrfToken } from "../csrf";

describe("GET /me", () => {
  const userId = randomUUID();
  const email = `test${userId}@example.com`;
  const password = "12345678";

  beforeAll(async () => {
    const passwordHash = await bcrypt.hash(password, 10);

    await prisma.user.create({
      data: {
        id: userId,
        name: "test",
        email,
        passwordHash,
        role: "ATTENDEE",
        isActive: true,
      },
    });
  });

  afterAll(async () => {
    await prisma.user.deleteMany({
      where: { id: userId },
    });
  });

  test("ログイン済みuser、200を返してuser情報も返す", async () => {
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
    .get("/api/auth/me")
    .set("X-CSRF-Token", newCsrfToken);

    expect(response.status).toBe(200);
    expect(response.body.data).toEqual(
      expect.objectContaining({
        id: userId,
        name: "test",
        email,
        role: "ATTENDEE",
      }),
    );
  });

  test("未ログイン、401を返す", async () => {
    const agent = request.agent(app);
    const csrfToken = await getCsrfToken(agent);
    const response = await agent
    .get("/api/auth/me")
    .set("X-CSRF-Token", csrfToken);

    expect(response.status).toBe(401);
    expect(response.body).toEqual({
      message: "loginが必要です",
    });
  });

  test("isActive=false、401を返す", async () => {
    try {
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

      await prisma.user.update({
        where: {
          email,
        },
        data: {
          isActive: false,
        },
      });

      const newCsrfToken = await getCsrfToken(agent);
      const response = await agent
      .get("/api/auth/me")
      .set("X-CSRF-Token", csrfToken);

      expect(response.status).toBe(401);
      expect(response.body).toEqual({
        message: "このuserは無効です",
      });
    } finally {
        await prisma.user.update({
            where: {
                email,
            },
            data: {
                isActive: false,
            },
        });
    };
  });
});
