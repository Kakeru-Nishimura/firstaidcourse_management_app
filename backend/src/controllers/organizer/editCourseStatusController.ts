import type { Request, Response } from "express";
import { z } from "zod";
import { editCourseStatusService } from "../../services/organizer/editCourseStatusService";
import type { AuthLocals } from "../../types/authLocals";
import { Prisma } from "../../generated/prisma/client";
import { prisma } from "../../lib/prisma";

export const editCourseStatusController = async (
  req: Request,
  res: Response<unknown, AuthLocals>,
) => {
  // res.localsに保存したuser情報からidを取得
  const organizerId = res.locals.user.id;

  // zodを使ってuuid型を検証
  const result = z.uuid().safeParse(req.params.id);

  if (!result.success) {
    return res.status(400).json({
      message: "講習IDの形式が不正です",
    });
  }

  const courseId = result.data;

  try {
    const editStatus = await editCourseStatusService(courseId, organizerId);

    if (!editStatus) {
      return res.status(404).json({
        message: "講習が存在しません",
      });
    }

    return res.status(200).json({
      data: editStatus,
    });
  } catch (error) {
    if (
      // このエラーはprismaのエラーでかつ、prismaエラーコード P2025に当てはまるか確認。
      // P2025 必要なレコードが１件も見つからない
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2025"
    ) {
      const course = await prisma.course.findFirst({
        where: {
            id: courseId,
            organizerId,
        },
        select: {
            status: true,
        },
      });

      if(!course) {
        return res.status(404).json({
            message: "講習が存在しません",
        });
      }

      if(course.status === "PUBLISHED") {
        return res.status(409).json({
            message: "既に公開済みです",
        });
      }
    }

    return res.status(500).json({
      message: "登録に失敗しました",
    });
  }
};
