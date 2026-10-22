import { afterAll, beforeAll, describe, expect, test } from 'vitest';
import { randomUUID } from "node:crypto";
import bcrypt from 'bcrypt';
import { prisma } from '../../src/lib/prisma';
import request from 'supertest';
import app from '../../src/app';
 
describe("POST /logout", () =>{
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
            },
        });
    });

    afterAll(async () => {
        await prisma.user.deleteMany({
            where: { id: userId },
        });
    });

    test("logout成功、204返す", async () => {
        const agent = request.agent(app);
        const loginResponse = await agent.post('/api/auth/login').send({
            email,
            password,
        });

        expect(loginResponse.status).toBe(200);

        const logoutResponse = await agent.post('/api/auth/logout');

        expect(logoutResponse.status).toBe(204);

        const meResponse = await agent.get('/api/auth/me');

        expect(meResponse.status).toBe(401);
    });

    test("未ログイン、204返す", async () => {
        const response = await request(app).post('/api/auth/logout');

        expect(response.status).toBe(204);
    });
});