import { prisma } from "../../lib/prisma";

export const deleteCourseService = async (
    courseId: string,
    organizerId: string,
) => {
    const deleteCourse = await prisma.course.deleteMany({
        where: {
            id: courseId,
            organizerId,
            // 条件に一致する値が１件もないをフィルターしてる
            // SQLでは NOT EXISTS
            // 今回で言うと、courseId,organizerIdに紐づくregistrationsの値がないっていう意味
            registrations: {
                none: {},
            },
        },
    });

    return deleteCourse;
};