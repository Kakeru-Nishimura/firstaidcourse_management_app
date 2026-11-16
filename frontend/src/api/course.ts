import { apiRequest } from "./client";

export const getCourses = async () => {
    return await apiRequest('/courses');
};