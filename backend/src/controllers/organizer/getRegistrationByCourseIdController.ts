import type { Request, Response } from "express";
import { z } from 'zod';
import type { AuthLocals } from "../../types/authLocals";
import { getRegistrationService } from "../../services/organizer/getRegistrationByCourseIdService";

export const getRegistrationController = async (
    req: Request,
    res: Response<unknown, AuthLocals>,
) => {
    const params = z.uuid().safeParse(req.params.id);

    if(!params.success) {
        return res.status(400).json({
            message: "講習IDが不正です",
        });
    }

    const courseId = params.data;

    const organizerId = res.locals.user.id;

    try {
        const registrations = await getRegistrationService(organizerId, courseId);

        return res.status(200).json({
            data: registrations,
        });
    } catch(error) {
        if(error instanceof Error) {
            if(error.message === "講習が存在しません") {
                return res.status(404).json({
                    message: "講習が存在しません",
                });
            }
        }

        return res.status(500).json({
            message: "申し込みの取得に失敗しました",
        });
    };

};