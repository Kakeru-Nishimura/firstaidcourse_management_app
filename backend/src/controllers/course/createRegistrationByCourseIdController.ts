import type { Request, Response } from "express";
import { z } from "zod";
import type { AuthLocals } from "../../types/authLocals";
import { createRegistrationService } from "../../services/course/createRegistrationByCourseIdService";

export const createRegistrationController = async (
  req: Request,
  res: Response<unknown, AuthLocals>,
) => {
  const result = z.uuid().safeParse(req.params.id);

  if (!result.success) {
    return res.status(400).json({
      message: "入力形式が不正です",
    });
  }

  const courseId = result.data;

  const userId = res.locals.user.id;

  try {
    const create = await createRegistrationService(courseId, userId);

    return res.status(201).json({
      data: create,
    });
  } catch (error) {
    if(error instanceof Error) {
        if(error.message === "講習が存在しません") {
            return res.status(404).json({
                message: "講習が存在しません",
            });
        }

        // serviceで発生したerrorがcontrollerに投げられて、
        // controllerのcatchでerrorを受け取ってerror処理をする。
        // 処理の内容は、serviceで投げたerrorのメッセージを受け取って処理をしている。
        if(error.message === "講習が公開されていません") {
            return res.status(409).json({
                message: "講習が公開されていません",
            });
        }
        
        if(error.message === "締め切りが過ぎています") {
            return res.status(409).json({
                message: "締め切りが過ぎています",
            });
        }

        if(error.message === "定員数に達しています") {
            return res.status(409).json({
                message: "定員数に達しています",
            });
        }

        if(error.message === "もう既に申し込み済みです") {
            return res.status(409).json({
                message: "もう既に申し込み済みです",
            });
        }
    }

    return res.status(500).json({
        message: "登録に失敗しました",
    });
  };
};
