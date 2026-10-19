import type { Request, Response } from "express";
import { loginUser } from "../../services/auth/authLoginService";
import { z } from 'zod';

export const loginUserController = async (
    req: Request,
    res: Response,
) => {
    //入力値の検証を定義
    const loginSchema = z.object({
        email: z.email(),
        password: z.string().min(1),
    });
    
    //定義した入力値検証に従ってreq.bodyにあるものを検証する
    const result = loginSchema.safeParse(req.body);

    if(!result.success) {
        return res.status(400).json({
            message: "email、passwordを入力してください",
        });
    }

    //入力値検証済みからemail,passwordを取り出す
    const { email, password } = result.data;

    const user = await loginUser(email, password);

    if(!user) {
        return res.status(401).json({
            message: "emailまたはpasswordが正しくありません",
        });
    }

    //.generateはsession再生成してくれる
    req.session.regenerate((err) => {
        if(err) {
            return res.status(500).json({
                message: "sessionの作成に失敗しました",
            });
        }
        //sessionにuserId保存
        req.session.userId = user.id;

        req.session.save((err) => {
            if(err) {
                return res.status(500).json({
                    message: "sessionの作成に失敗しました",
                });
            }

            res.status(200).json({
                data: user,
            });
        });
    });
};