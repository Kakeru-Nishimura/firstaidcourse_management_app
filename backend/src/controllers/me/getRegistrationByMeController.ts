import type { Request, Response } from "express";
import type { AuthLocals } from "../../types/authLocals";
import { getRegistrationByMeService } from "../../services/me/getRegistrationByMeService";

export const getRegistrationByMeController = async (
  req: Request,
  res: Response<unknown, AuthLocals>,
) => {
  const userId = res.locals.user.id;

  try {
    const getRegistration = await getRegistrationByMeService(userId);

    return res.status(200).json({
      data: getRegistration,
    });
  } catch (error) {
    return res.status(500).json({
        message: "一覧取得に失敗しました",
    });
  }
};
