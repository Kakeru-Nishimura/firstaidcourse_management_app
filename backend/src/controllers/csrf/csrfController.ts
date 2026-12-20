import type { RequestHandler } from "express";
import { generateCsrfToken } from "../../utils/csrf";

export const getCsrfToken: RequestHandler = (
    req,
    res,
    next
) => {
    if (!req.session.csrfToken) {
        req.session.csrfToken = generateCsrfToken();
    }

    res.setHeader("Cache-Control", "no-store");

    req.session.save((err) => {
        if (err) {
            return next(err);
        }

        res.status(200).json({
            csrfToken: req.session.csrfToken,
        });
    });
};