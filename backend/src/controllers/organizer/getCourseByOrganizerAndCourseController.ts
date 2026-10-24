import type { Request, Response } from "express";
import { z } from "zod";
import { getCourseByOrganizerAndCourseService } from "../../services/organizer/getCourseByOrganizerAndCourseService";
import type { AuthLocals } from "../../types/authLocals";

export const getCourseByOrganizerAndCourseController = async (
    req: Request,
    res: Response<unknown, AuthLocals>,
) => {
    // zodでURLについてるidの形式が正しいか検証
    const result = z.uuid().safeParse(req.params.id);

    if(!result.success) {
        return res.status(400).json({
            message: "講習IDの形式が不正です",
        });
    }

    const courseId = result.data;

    // res.localsに保存してあるuser情報からidだけを取り出す。AuthLocalsの型情報も読み込む
    const organizerId = res.locals.user.id;

    const getCourseByOrganizerAndCourse = await getCourseByOrganizerAndCourseService(organizerId, courseId);

    if(!getCourseByOrganizerAndCourse) {
        return res.status(404).json({
            message: "講習が存在しません",
        });
    }

    return res.status(200).json({
        data: getCourseByOrganizerAndCourse,
    });
};