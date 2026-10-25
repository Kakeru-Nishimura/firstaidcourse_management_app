import { prisma } from "../../lib/prisma";

export const editCourseStatusService = async (
    courseId: string,
    organizerId: string,
) => {
    const editStatus = await prisma.course.update({
        where: {
            id: courseId,
            organizerId,
            status: "DRAFT",
        },
        data: {
            status: "PUBLISHED",
            // new Data 新しい日時を入れたい時に使う
            publishedAt: new Date(),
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

    return editStatus;
};