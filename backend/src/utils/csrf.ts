import { randomBytes } from "node:crypto";

export const generateCsrfToken = (): string => {
    return randomBytes(32).toString("hex");
};