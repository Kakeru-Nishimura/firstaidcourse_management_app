import request from "supertest";
import { expect } from "vitest";

type Agent = ReturnType<typeof request.agent>;

export const getCsrfToken = async (
    agent: Agent
): Promise<string> => {
    const response = await agent
        .get("/api/csrf-token")
        .expect(200);

    const csrfToken = response.body.csrfToken;

    expect(csrfToken).toMatch(/^[0-9a-f]{64}$/);

    return csrfToken;
};