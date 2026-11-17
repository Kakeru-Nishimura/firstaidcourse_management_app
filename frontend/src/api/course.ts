import { apiRequest } from "./client";

export const getCourses = async () => {
    return await apiRequest('/courses');
};

export const createRegistrations = async (
    courseId: string,
) => {
    return await apiRequest(`/courses/${courseId}/registrations`, {
        method: "POST",
    });
};