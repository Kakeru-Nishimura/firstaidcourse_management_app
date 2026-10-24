import { prisma } from "../../lib/prisma";

export const getCourseByOrganizerService = async (
    organizerId: string,
) => {
    const getCourse = await prisma.course.findMany({
        where: {
            organizerId,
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
        orderBy: {
            startsAt: "asc",
        },
    });

    return getCourse;
};