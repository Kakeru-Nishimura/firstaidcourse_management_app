import { apiRequest } from "./client";

type RegistrationStatus = "CONFIRMED" | "CANCELLED"

export const getMe = async () => {
    return await apiRequest('/me/registrations');
};

export const editRegistrationStatus = async (
    id: string,
    status: RegistrationStatus,
) => {
    return await apiRequest(`/me/registrations/${id}/cancel`, {
        method: "PATCH",
        body: JSON.stringify({ status }),
    });
};