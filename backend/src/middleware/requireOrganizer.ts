import type { Request, Response, NextFunction } from 'express';
import type { AuthLocals } from '../types/authLocals';

export const requireOrganizer = (
    req: Request,
    res: Response<unknown, AuthLocals>,
    next: NextFunction,
) => {
    // res.localsにrequireAuthで保存したuser情報を取り出す
    const user = res.locals.user;

    // 取り出したuser情報からroleがORGANIZERか検証。 =認可
    if(user.role !== "ORGANIZER") {
        // 認証されてるけど認可されない場合、403を返す
        return res.status(403).json({
            message: "ORGANIZER権限がありません",
        });
    }

    next();
};