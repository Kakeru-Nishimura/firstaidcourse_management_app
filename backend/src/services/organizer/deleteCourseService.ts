import { prisma } from "../../lib/prisma";

export const deleteCourseService = async (
    courseId: string,
    organizerId: string,
) => {
    const deleteCourse = await prisma.course.deleteMany({
        where: {
            id: courseId,
            organizerId,
            registrations: {
                none: {},
            },
        },
    });

    return deleteCourse;
};