import { randomUUID } from "node:crypto";
import { afterAll, beforeAll, describe, expect, test } from "vitest";
import bcrypt from "bcrypt";
import { prisma } from "../../src/lib/prisma";
import request from "supertest";
import app from "../../src/app";

describe("POST /auth/register", () => {
  const userId = randomUUID();
  const email = `test${userId}@example.com`;
  const password = "12345678";

  beforeAll(async () => {
    const passwordHash = await bcrypt.hash(password, 10);

    await prisma.user.create({
      data: {
        id: userId,
        name: "test",
        email: "test_unique@example.com",
        passwordHash,
        role: "ATTENDEE",
      },
    });
  });

  afterAll(async () => {
    await prisma.user.deleteMany({
      where: { id: userId },
    });
  });

  test("入力値が正しくuser情報作成、201返す", async () => {
    try {
      const response = await request(app).post("/api/auth/register").send({
        name: "test-1",
        email,
        password,
        role: "ATTENDEE",
      });

      expect(response.status).toBe(201);
      expect(response.body.data).toEqual(
        expect.objectContaining({
          name: "test-1",
          email,
          role: "ATTENDEE",
        }),
      );

      const dbUser = await prisma.user.findUnique({
        where: { email },
      });

      expect(dbUser).not.toBeNull();
      expect(dbUser!.passwordHash).not.toBe(password);
      expect(await bcrypt.compare(password, dbUser!.passwordHash)).toBe(true);
    } finally {
      await prisma.user.deleteMany({
        where: { email },
      });
    }
  });

  test("emailの重複エラー、409を返す", async () => {
    const response = await request(app).post('/api/auth/register').send({
        name: "TEST",
        email: "test_unique@example.com",
        password,
        role: "ORGANIZER",
    });

    expect(response.status).toBe(409);
    expect(response.body).toEqual({
        message: "登録できませんでした",
    });

    const notDbUser = await prisma.user.findUnique({
        where: { email: "test_unique@example.com" },
    });

    expect(notDbUser).toEqual(
        expect.objectContaining({
            name: "test",
            role: "ATTENDEE",
        }),
    );
  });
});
