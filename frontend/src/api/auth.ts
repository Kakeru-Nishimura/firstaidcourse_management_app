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

export const loginApi = async (
    email: string,
    password: string,
) => {
    return await apiRequest('/auth/login', {
        method: "POST",
        body: JSON.stringify({
            email,
            password,
        }),
    });
};

export const meApi = async () => {
    return await apiRequest('/auth/me');
};

export const logoutApi = async () => {
    return await apiRequest('/auth/logout', {
        method: "POST",
    });
};