import type { Request, Response } from "express";
import { AuthLocals } from "../../types/authLocals";

export const meController = async (
    req: Request,
    res: Response<unknown, AuthLocals>,
) => {
    // res.localsからuserを取り出す
    const user = res.locals.user;

    return res.status(200).json({
        data: user,
    });
};