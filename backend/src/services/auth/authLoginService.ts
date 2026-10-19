import { prisma } from "../../lib/prisma";
import bcrypt from 'bcrypt';

export const loginUser = async (
    email: string,
    password: string,
) => {
    const user = await prisma.user.findUnique({
        where: {
            email,
        },
    });

    if(!user) {
        return null
    };

    //bcryptを元に戻して入力した元のpasswordと一致してるか確認
    const hashedPass = await bcrypt.compare(password, user.passwordHash);

    if(!hashedPass) {
        return null
    };

    //仕様でuserが有効か無効かを確認。退会機能を作っていないから
    if(!user.isActive) {
        return null
    };

    return {
        // ただuserって返せばpasswordとかも全部返してしまう
        id: user.id,
        name: user.name,
        role: user.role,
    };
};