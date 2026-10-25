import type { Request, Response } from "express";
import type { AuthLocals } from "../../types/authLocals";
import { z } from 'zod';
import { deleteCourseService } from "../../services/organizer/deleteCourseService";
import { prisma } from "../../lib/prisma";

export const deleteCourseController = async (
    req: Request,
    res: Response<unknown, AuthLocals>,
) => {
    const organizerId = res.locals.user.id;

    const result = z.uuid().safeParse(req.params.id);

    if(!result.success) {
        return res.status(400).json({
            message: "講習IDが必要です",
        });
    }

    const courseId = result.data;

    try {
        const deleteCourse = await deleteCourseService(courseId, organizerId);

        if(deleteCourse.count === 1) {
            // .statusはステータスコードを設定するだけで処理を終了しない
            // .sendStatusはステータスコードを設定し、レスポンスを終了する  
            // ここを.statusにしていてずっとエラーになってた。一個ずつconsole.log出して見つけた
            return res.sendStatus(204);
        }

        const findCourse = await prisma.course.findUnique({
            where: {
                id: courseId,
                organizerId,
            },
            select: {
                id: true,
            },
        });

        if(!findCourse) {
            return res.status(404).json({
                message: "講習が存在しません",
            });
        }

        return res.status(409).json({
            message: "申し込みがある講習は削除できません",
        });
    }catch(error) {
        return res.status(500).json({
            message: "登録に失敗しました",
        });
    }
};