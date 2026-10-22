import type { Request, Response } from "express";

export const logoutController = (req: Request, res: Response) => {

  // サーバー側のsession storeを削除する(destroy)
  req.session.destroy((err) => {
    if (err) {
      return res.status(500).json({
        message: "logout失敗しました",
      });
    }

    // ブラウザ側からcookieを消す
    res.clearCookie("connect.sid");
    res.sendStatus(204);
  });
};

// サーバー側だけ(destroy)の処理だと、ブラウザに古いcookieが残る。
// ブラウザ側だけ(clearCookie)の処理だと、サーバーにcookieが残る。
