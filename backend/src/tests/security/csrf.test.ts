import request from "supertest";
import { describe, test, expect } from "vitest";
import app from "../../app";
import { getCsrfToken } from "../csrf";

describe("CSRF対策", () => {
    test("CSRFトークンを取得できる", async () => {
        const agent = request.agent(app);

        const response = await agent
            .get("/api/csrf-token");

        expect(response.status).toBe(200);
        expect(response.body.csrfToken)
            .toMatch(/^[0-9a-f]{64}$/);
        expect(response.headers["cache-control"])
            .toContain("no-store");
    });

    test("同じセッションでは同じトークンを返す", async () => {
        const agent = request.agent(app);

        const token1 = await getCsrfToken(agent);
        const token2 = await getCsrfToken(agent);

        expect(token1).toBe(token2);
    });

    test("正しいトークンなら後続処理に進む", async () => {
        const agent = request.agent(app);
        const token = await getCsrfToken(agent);

        const response = await agent
            .post('/api/auth/login')
            .set("X-CSRF-Token", token)
            .send({});

        expect(response.status).toBe(400);
    });

    test("トークンがない場合は403を返す", async () => {
        const agent = request.agent(app);

        await getCsrfToken(agent);

        const response = await agent
            .post('/api/auth/login')
            .send({});

        expect(response.status).toBe(403);
        expect(response.body.code)
            .toBe("CSRF_TOKEN_INVALID");
    });

    test("不正なトークンの場合は403を返す", async () => {
        const agent = request.agent(app);
        const token = await getCsrfToken(agent);

        const invalidToken =
            (token[0] === "a" ? "b" : "a") + token.slice(1);

        const response = await agent
            .post('/api/auth/login')
            .set("X-CSRF-Token", invalidToken)
            .send({});

        expect(response.status).toBe(403);
        expect(response.body.code)
            .toBe("CSRF_TOKEN_INVALID");
    });

    test("別セッションのトークンは拒否する", async () => {
        const agentA = request.agent(app);
        const agentB = request.agent(app);

        const tokenA = await getCsrfToken(agentA);
        const tokenB = await getCsrfToken(agentB);

        expect(tokenA).not.toBe(tokenB);

        const response = await agentB
            .post('/api/auth/login')
            .set("X-CSRF-Token", tokenA)
            .send({});

        expect(response.status).toBe(403);
        expect(response.body.code)
            .toBe("CSRF_TOKEN_INVALID");
    });

    test("セッションCookieなしでは拒否する", async () => {
        const agent = request.agent(app);
        const token = await getCsrfToken(agent);

        const response = await request(app)
            .post('/api/auth/login')
            .set("X-CSRF-Token", token)
            .send({});

        expect(response.status).toBe(403);
        expect(response.body.code)
            .toBe("CSRF_TOKEN_INVALID");
    });
});