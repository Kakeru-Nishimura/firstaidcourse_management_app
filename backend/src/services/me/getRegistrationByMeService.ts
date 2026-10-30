import { prisma } from "../../lib/prisma";

export const getRegistrationByMeService = async (
    userId: string,
) => {
    const getRegistration = await prisma.registration.findMany({
        where: {
            userId,
        },
        // 今後フロントで使いやすいようにselectの値は考える必要がある
        select: {
            id: true,
            userId: true,
            courseId: true,
            status: true,
            attendanceStatus: true,
            confirmedAt: true,
            user: {
                select: {
                    name: true,
                    email: true,
                },
            },
            course: {
                select: {
                    title: true,
                    description: true,
                    venue: true,
                    startsAt: true,
                    endsAt: true,
                    registrationDeadline: true,
                    capacity: true,
                    status: true,
                },
            },
        },
        orderBy: {
            confirmedAt: "asc",
        },
    });

    return getRegistration;
};