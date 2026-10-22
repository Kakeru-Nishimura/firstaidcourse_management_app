import { afterAll, beforeAll, describe, expect, test } from "vitest";
import app from "../../src/app";
import { randomUUID } from "node:crypto";
import { prisma } from "../../src/lib/prisma";
import request from 'supertest';

describe("GET /api/courses", () => {
  const organizerId = randomUUID();
  const courseId = randomUUID();

  beforeAll(async () => {
    await prisma.user.create({
      data: {
        id: organizerId,
        name: "test",
        email: `test${organizerId}@example.com`,
        passwordHash: "testPass",
        role: "ORGANIZER",
      },
    });

    await prisma.course.create({
        data: {
            id: courseId,
            organizerId,
            title: "test普通救命講習",
            description: "test",
            venue: "test消防署",
            startsAt: new Date("2026-11-01T09:00:00+09:00"),
            endsAt: new Date("2026-11-01T09:30:00+09:00"),
            registrationDeadline: new Date("2026-11-01T08:00:00+09:00"),
            capacity: 20,
            status: "PUBLISHED",
            publishedAt: new Date("2026-11-01T07:00:00+09:00"),
        },
    })
  });

  afterAll(async () => {
    await prisma.course.deleteMany({
        where: { id: courseId },
    });

    await prisma.user.deleteMany({
        where: { id: organizerId },
    });
  });

  test("公開中の講習取得", async () => {
    const response = await request(app)
        .get("/api/courses");

    expect(response.status).toBe(200);

    expect(response.body.data).toEqual(
        expect.arrayContaining([
            expect.objectContaining({
                id: courseId,
                title: "test普通救命講習",
                capacity: 20,
            }),
        ]),
    );
  });
});
