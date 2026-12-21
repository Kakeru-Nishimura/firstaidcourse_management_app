import { afterAll, beforeAll, describe, expect, test } from 'vitest';
import { randomUUID } from "node:crypto";
import bcrypt from 'bcrypt';
import { prisma } from '../../lib/prisma';
import request from 'supertest';
import app from '../../app';
import { getCsrfToken } from '../csrf';
 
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
        const logoutResponse = await agent
        .post('/api/auth/logout')
        .set("X-CSRF-Token", newCsrfToken);

        expect(logoutResponse.status).toBe(204);

        const meResponse = await agent.get('/api/auth/me');

        expect(meResponse.status).toBe(401);
    });

    test("未ログイン、204返す", async () => {
        const agent = request.agent(app);
        const csrfToken = await getCsrfToken(agent);
        const response = await agent
        .post('/api/auth/logout')
        .set("X-CSRF-Token", csrfToken);

        expect(response.status).toBe(204);
    });
});