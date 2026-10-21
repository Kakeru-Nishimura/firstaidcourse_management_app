import type { User } from '../generated/prisma/models/User';

export type AuthLocals = {
    // Pickはtypescriptが標準で持ってるユーティリティ型のひとつ。
    // Pick<元々ある型、　"その元からある型から取り出す内容"> っていう書き方。
    // 今回は、userに対して直接このPickを適用させてる
    user: Pick<
    User,
    "id" | "name" | "email" | "role" | "isActive"
    >;
};