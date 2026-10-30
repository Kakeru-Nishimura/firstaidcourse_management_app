import { prisma } from "../../lib/prisma";

export const editStatusService = async (
    userId: string,
    registrationId: string,
) => {
    const editStatus = await prisma.registration.update({
        where: {
            id: registrationId,
            userId,
            status: "CONFIRMED",
        },
        data: {
            status: "CANCELLED",
            cancelledAt: new Date(),
        },
        select: {
            id: true,
            userId: true,
            courseId: true,
            status: true,
            attendanceStatus: true,
            confirmedAt: true,
            cancelledAt: true,
        },
    });

    return editStatus;
};