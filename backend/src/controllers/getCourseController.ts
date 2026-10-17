import type { Request, Response } from "express";
import { getCourseService } from "../services/getCourseService";

export const getCourseController = async (
    req: Request,
    res: Response,
) => {
    const course = await getCourseService();

    res.status(200).json({
        data: course,
    });
};