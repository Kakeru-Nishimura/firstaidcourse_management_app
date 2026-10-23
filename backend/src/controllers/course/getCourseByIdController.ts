import type { Request, Response } from "express";
import { courseByIdService } from "../../services/course/getCourseByIdService";
import { z } from 'zod';

export const getCourseByIdController = async (
    req: Request,
    res: Response,
) => {
    // APIのURLに入るidをzodでUUIDの形式か検証。
    const result = z.uuid().safeParse(req.params.id);

    if(!result.success) {
        return res.status(400).json({
            message: "講習IDの形式が不正です",
        });
    }

    const courseId = result.data;

    if(!courseId) {
        return res.status(400).json({
            message: "講習IDが必要です",
        });
    }

    const courseById = await courseByIdService(courseId);

    if(!courseById) {
        return res.status(404).json({
            message: "講習が存在しません",
        });
    }

    return res.status(200).json({
        data: courseById,
    });
};