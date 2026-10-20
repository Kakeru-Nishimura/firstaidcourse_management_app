import { prisma } from "../../lib/prisma";
import bcrypt from 'bcrypt';
import type { User_role } from '../../generated/prisma/enums'

export const registerUser = async (
    name: string,
    email: string,
    password: string,
    // db設計の時作ったenumをgenerateしたファイルから呼ぶ
    role: User_role,
) => {
    const passwordHash = await bcrypt.hash(password, 10);

    const createUser = await prisma.user.create({
        data: {
            name,
            email,
            passwordHash,
            role,
        },
        select: {
            id: true,
            name: true,
            email: true,
            role: true,
        },
    });

    return createUser;
};