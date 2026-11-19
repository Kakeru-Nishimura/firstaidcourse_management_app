import { apiRequest } from "./client";

export const registerApi = async (
    name: string,
    email: string,
    password: string,
    role: string,
) => {
    return await apiRequest('/auth/register', {
        method: "POST",
        body: JSON.stringify({
            name,
            email,
            password,
            role,
        }),
    });
};