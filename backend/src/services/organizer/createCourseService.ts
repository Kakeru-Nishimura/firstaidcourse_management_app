import { prisma } from "../../lib/prisma";

export const createCourseService = async (
    organizerId: string,
    title: string,
    description: string,
    venue: string,
    // zodで変換後のDate型を定義する
    startsAt: Date,
    endsAt: Date,
    registrationDeadline: Date,
    capacity: number,
) => {
    const createCourse = await prisma.course.create({
        data: {
            organizerId,
            title,
            description,
            venue,
            startsAt,
            endsAt,
            registrationDeadline,
            capacity,
            // statusはDRAFTのみ受け入れる。　
            // 作成と同時に公開になるのを防ぐため
            // DRAFT なら publishedAt = null
            status: "DRAFT",
            publishedAt: null,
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

    return createCourse;
};