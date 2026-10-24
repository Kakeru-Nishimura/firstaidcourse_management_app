import type { Request, Response } from "express";
import { getCourseByOrganizerService } from "../../services/organizer/getCourseByOrganizerService";
import type { AuthLocals } from "../../types/authLocals";

export const getCourseByOrganizerIdController = async (
    req: Request,
    res: Response<unknown, AuthLocals>,
) => {
    // requireAuthでres.localsに保存したuser情報の中のidだけを取り出す
    const organizerId = res.locals.user.id;

    const getByOrganizerId = await getCourseByOrganizerService(organizerId);

    return res.status(200).json({
        data: getByOrganizerId,
    });
};