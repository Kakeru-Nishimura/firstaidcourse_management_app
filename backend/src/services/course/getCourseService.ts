import { prisma } from '../../lib/prisma';

export const getCourseService = async () => {
    const getCourses = await prisma.course.findMany({
        where: {
            startsAt: {
                gt: new Date(),
            },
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
        orderBy: {
            startsAt: "asc",
        },
    });

    return getCourses;
};