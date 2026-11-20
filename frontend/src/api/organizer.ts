import { apiRequest } from "./client";

export const getOrganizerCourses = async () => {
    return await apiRequest('/organizers/courses');
};