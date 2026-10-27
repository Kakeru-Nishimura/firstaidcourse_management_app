import { prisma } from "../../lib/prisma";

export const createRegistrationService = async (
    courseId: string,
    userId: string,
) => {
    const publishedCourse = await prisma.course.findUnique({
        where: {
            id: courseId,
        },
        select: {
            id: true,
            registrationDeadline: true,
            capacity: true,
            status: true,
            publishedAt: true,
        },
    });

    // throw new Error はserviceの処理を中断してerrorを投げる。
    // 例外が発生して、catchが実行される。
    // 実際catchがなくても例外は発生して、controllerに投げられて入るけど、catchで受け取って処理する場所がなければただerrorになって終わる。
    if(!publishedCourse) {
        throw new Error("講習が存在しません");
    }

    if(publishedCourse.status !== "PUBLISHED") {
        throw new Error("講習が公開されていません");
    }

    if(publishedCourse.registrationDeadline <= new Date()) {
        throw new Error("締め切りが過ぎています");
    }

    const confirmedCount = await prisma.registration.count({
        where: {
            courseId,
            status: "CONFIRMED",
        },
    });

    if(confirmedCount >= publishedCourse.capacity) {
        throw new Error("定員数に達しています");
    }

    const user = await prisma.registration.findFirst({
        where: {
            userId,
            courseId,
        },
    });

    if(user) {
        throw new Error("もう既に申し込み済みです");
    }

    const createRegistration = await prisma.registration.create({
        data: {
            courseId,
            userId,
            status: "CONFIRMED",
            attendanceStatus: "UNRECORDED",
            confirmedAt: new Date(),
        },
        select: {
            id: true,
            courseId: true,
            userId: true,
            status: true,
            attendanceStatus: true,
            confirmedAt: true,
        },
    });

    return createRegistration;
};