import { prisma } from "../../lib/prisma";

export const editAttendanceStatusService = async (
    registrationId: string,
    organizerId: string,
    courseId: string,
    attendanceStatus: "PRESENT" | "ABSENT",
) => {
    const findCourse = await prisma.course.findUnique({
        where: {
            id: courseId,
            organizerId,
        },
    });

    if(!findCourse) {
        throw new Error("講習が存在しません");
    }

    const findRegistration = await prisma.registration.findFirst({
        where: {
            id: registrationId,
            courseId,
        },
    });

    if(!findRegistration) {
        throw new Error("申し込みが存在しません");
    }

    if(findRegistration.status === "CANCELLED") {
        throw new Error("キャンセル済みです");
    }


    const editAttendanceStatus = await prisma.registration.update({
        where: {
            id: registrationId,
            courseId,
            status: "CONFIRMED",
        },
        data: {
            attendanceStatus, 
        },
        select: {
            id: true,
            userId: true,
            courseId: true,
            status: true,
            attendanceStatus: true,
            confirmedAt: true,
        },
    });

    return editAttendanceStatus;
};