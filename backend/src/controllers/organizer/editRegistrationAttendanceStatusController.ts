import type { Request, Response } from "express";
import type { AuthLocals } from "../../types/authLocals";
import { registrationBodySchema, registrationParamsSchema } from "../../schema/registrationSchema";
import { editAttendanceStatusService } from "../../services/organizer/editRegistrationAttendanceStatusService";

export const editRegistrationController = async (
    req: Request,
    res: Response<unknown, AuthLocals>,
) => {
    const organizerId = res.locals.user.id;
    const params = registrationParamsSchema.safeParse(req.params);
    const body = registrationBodySchema.safeParse(req.body);

    if(!params.success || !body.success) {
        return res.status(400).json({
            message: "入力値が不正です",
        });
    }

    try {
        // オブジェクトで送受信していない
        const editRegistration = await editAttendanceStatusService(
            params.data.registrationId, 
            organizerId, 
            params.data.courseId, 
            body.data.attendanceStatus,
        );

        return res.status(200).json({
            data: editRegistration,
        });
    }catch(error) {
        // serviceで投げたerrorをcatchで受け取って、処理している
        if(error instanceof Error) {
            if(error.message === "講習が存在しません") {
                return res.status(404).json({
                    message: "講習が存在しません",
                });
            }

            if(error.message === "申し込みが存在しません") {
                return res.status(404).json({
                    message: "申し込みが存在しません",
                });
            }

            if(error.message === "キャンセル済みです") {
                return res.status(409).json({
                    message: "キャンセル済みです",
                });
            }
        };

        return res.status(500).json({
            message: "出欠の更新に失敗しました",
        });
    };
};