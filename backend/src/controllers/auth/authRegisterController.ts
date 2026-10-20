import type { Request, Response } from "express";
import { registerUser } from "../../services/auth/authRegisterService";
import { registerSchema } from "../../schema/registerSchema";
import { Prisma } from "../../generated/prisma/client";

export const registerController = async (
    req: Request, 
    res: Response
) => {
  //　zod型定義ファイル作成
  const result = registerSchema.safeParse(req.body);

  if (!result.success) {
    return res.status(400).json({
      message: "入力が正しくありません",
    });
  }

  const { name, email, password, role } = result.data;

  try {
    const newUser = await registerUser(name, email, password, role);

    return res.status(201).json({
      data: newUser,
    });
  } catch (error) {
    if(
        //　catch(error)のerrorがprismaの中のエラーに該当するかをまず確定させる。 左のエラーは 右のエラーの中の一部に該当するか？みたいな
        error instanceof Prisma.PrismaClientKnownRequestError &&
        //　prismaの中のエラーコード(P2002 = unique制約エラー) に今回のエラーコードが一致するか
        error.code === 'P2002'
    ) {
        return res.status(409).json({
            message: "登録できませんでした",
        });
    }

    return res.status(500).json({
        message: "登録に失敗しました",
    });
  };
};
