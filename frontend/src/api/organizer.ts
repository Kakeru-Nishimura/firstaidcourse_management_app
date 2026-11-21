import { apiRequest } from "./client";

type CourseStatus = "DRAFT" | "PUBLISHED";

export const getOrganizerCourses = async () => {
    return await apiRequest('/organizers/courses');
};

export const editCourseStatus = async (
    id: string,
    status: CourseStatus,
) => {
    return await apiRequest(`/organizers/courses/${id}/publish`, {
        method: "POST",
        body: JSON.stringify({ status }),
    });
};

export const createCourse = async (
    title: string,
    description: string,
    venue: string,
    startsAt: string,
    endsAt: string,
    registrationDeadline: string,
    capacity: number,
) => {
    return await apiRequest('/organizers/courses', {
        method: "POST",
        body: JSON.stringify({
            title,
            description,
            venue,
            startsAt,
            endsAt,
            registrationDeadline,
            capacity,
        }),
    });
};

export const deleteCourse = async (
    id: string,
) => {
    return await apiRequest(`/organizers/courses/${id}`, {
        method: "DELETE",
    })
};

export const getRegistrations = async (
    courseId: string,
) => {
    return await apiRequest(`/organizers/courses/${courseId}/registrations`);
};