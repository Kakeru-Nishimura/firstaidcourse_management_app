import type { Request, Response } from "express";
import { createCourseSchema } from "../../schema/createCourseSchema";
import { createCourseService } from "../../services/organizer/createCourseService";
import type { AuthLocals } from "../../types/authLocals";

export const createCourseController = async (
    req: Request,
    res: Response<unknown, AuthLocals>,
) => {
    // res.localsに保存されたuser情報からidを取り出す。AuthLocalsの型定義も読み込む
    const organizerId = res.locals.user.id;

    // zodスキーマで入力の検証する
    const result = createCourseSchema.safeParse(req.body);

    if(!result.success) {
        return res.status(400).json({
            message: "入力が正しくありません",
        });
    }

    const {
        title,
        description,
        venue,
        startsAt,
        endsAt,
        registrationDeadline,
        capacity,
    } = result.data;

    const course = await createCourseService(organizerId, title, description, venue, startsAt, endsAt, registrationDeadline, capacity);

    return res.status(201).json({
        data: course,
    });
};