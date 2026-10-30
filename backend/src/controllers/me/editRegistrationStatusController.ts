import type { Request, Response } from "express";
import { z } from 'zod';
import { editStatusService } from "../../services/me/editRegistrationStatusService";
import type { AuthLocals } from "../../types/authLocals";
import { Prisma } from "../../generated/prisma/client";
import { prisma } from "../../lib/prisma";

export const editStatusController = async (
    req: Request,
    res: Response<unknown, AuthLocals>,
) => {
    const params = z.uuid().safeParse(req.params.id);

    if(!params.success) {
        return res.status(400).json({
            message: "申し込みIDが不正です",
        });
    }

    const registrationId = params.data;

    const userId = res.locals.user.id;

    try {
        const editStatus = await editStatusService(userId, registrationId);

        return res.status(200).json({
            data: editStatus,
        });
    } catch(error) {
        if(
            error instanceof Prisma.PrismaClientKnownRequestError &&
            // P2025 = dbに値が存在しない
            error.code === 'P2025'
        ) {
            const registration = await prisma.registration.findFirst({
                where: {
                    id: registrationId,
                    userId,
                },
            });

            if(!registration) {
                return res.status(404).json({
                    message: "申し込みが存在しません",
                });
            }

            if(registration.status === "CANCELLED") {
                return res.status(409).json({
                    message: "すでにキャンセル済みです",
                });
            }
        };

        return res.status(500).json({
            message: "キャンセル処理に失敗しました",
        });
    }
};