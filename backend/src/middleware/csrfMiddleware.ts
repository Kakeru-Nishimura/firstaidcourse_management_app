import type { RequestHandler } from "express";
import { timingSafeEqual } from "node:crypto";

export const verifyCsrfToken: RequestHandler = (
    req,
    res,
    next
) => {
    const safeMethods = ["GET", "HEAD", "OPTIONS"];

    if (safeMethods.includes(req.method)) {
        return next();
    }

    const sessionToken = req.session.csrfToken;
    const requestToken = req.get("X-CSRF-Token");

    if (!sessionToken || !requestToken) {
        res.status(403).json({
            code: "CSRF_TOKEN_INVALID",
            message: "CSRFトークンが無効です",
        });
        return;
    }

    const sessionBuffer = Buffer.from(sessionToken);
    const requestBuffer = Buffer.from(requestToken);

    if (
        sessionBuffer.length !== requestBuffer.length ||
        !timingSafeEqual(sessionBuffer, requestBuffer)
    ) {
        res.status(403).json({
            code: "CSRF_TOKEN_INVALID",
            message: "CSRFトークンが無効です",
        });
        return;
    }

    next();
};