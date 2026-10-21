import type { Request, Response, NextFunction } from 'express';
import { prisma } from '../lib/prisma';

export const requireAuth = async (
    req: Request,
    res: Response,
    next: NextFunction,
) => {
    const userId = req.session.userId;

    if(!userId) {
        return res.status(401).json({
            message: "loginが必要です",
        });
    }

    const user = await prisma.user.findUnique({
        where: {
            id: userId,
        },
        select: {
            id: true,
            name: true,
            email: true,
            role: true,
            isActive:true,
        },
    });

    if(!user) {
        return res.status(401).json({
            message: "userが存在しません",
        });
    }

    if(!user.isActive) {
        return res.status(401).json({
            message: "このuserは無効です",
        });
    }

    // localsは、同じレスポンスの中で後続処理にデータを共有したい時に使う。今回はそこにprismaで検索したuser情報を保存している
    res.locals.user = user;

    next();
};