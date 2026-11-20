import { apiRequest } from "./client";

export const getMe = async () => {
    return await apiRequest('/me/registrations');
};