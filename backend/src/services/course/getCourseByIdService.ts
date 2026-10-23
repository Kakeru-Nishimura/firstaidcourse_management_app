import { prisma } from "../../lib/prisma";

export const courseByIdService = async (
    courseId: string
) => {
    const getCourseById = await prisma.course.findUnique({
        where: {
            id: courseId,
            status: "PUBLISHED",
        },
        select: {
            id: true,
            organizerId: true,
            title: true,
            description: true,
            venue: true,
            startsAt: true,
            endsAt: true,
            registrationDeadline: true,
            capacity: true,
            status: true,
            publishedAt: true,
        },
    });

    return getCourseById;
};