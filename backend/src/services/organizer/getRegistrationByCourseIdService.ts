import { prisma } from "../../lib/prisma";

export const getRegistrationService = async (
    organizerId: string,
    courseId: string,
) => {
    const courseFind = await prisma.course.findUnique({
        where: {
            id: courseId,
            organizerId,
        },
    });

    if(!courseFind) {
        throw new Error("講習が存在しません");
    }

    const getRegistration = await prisma.registration.findMany({
        where: {
            courseId,
        },
        select: {
            id: true,
            courseId: true,
            userId: true,
            status: true,
            attendanceStatus: true,
            confirmedAt: true,
            user: {
                select: {
                    name: true,
                    email: true,
                },
            },
        },
        orderBy: {
            confirmedAt: "asc",
        },
    });

    return getRegistration;
};