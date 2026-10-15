import { prisma } from '../src/lib/prisma';
import bcrypt from 'bcrypt';

const password = "12345678" ;
const organizerId = "11111111-1111-1111-1111-111111111111";
const courseId = "22222222-2222-2222-2222-222222222222";
const registrationId = "33333333-3333-3333-3333-333333333333";
const userId = "44444444-4444-4444-4444-444444444444";

const seed = async () => {
    const passwordHash = await bcrypt.hash(password, 10);

    await prisma.user.create({
        data: {
            id: organizerId,
            name: "test",
            email: "test@example.com",
            passwordHash,
            role: "ORGANIZER",
        },
    });

    await prisma.user.create({
        data: {
            id: userId,
            name: "test2",
            email: "test2@example.com",
            passwordHash,
            role: "ATTENDEE",
        },
    });

    await prisma.course.create({
        data: {
            id: courseId,
            organizerId,
            title: "普通救命講習",
            description: "test",
            venue: "消防署",
            startsAt: new Date("2026-11-01T09:00:00+09:00"),
            endsAt: new Date("2026-11-01T09:30:00+09:00"),
            registrationDeadline: new Date("2026-11-01T08:00:00+09:00"),
            capacity: 20,
            status: "PUBLISHED",
            publishedAt: new Date("2026-11-01T07:00:00+09:00"),
        },
    });

    await prisma.registration.create({
        data: {
            id: registrationId,
            courseId,
            userId,
            status: "CONFIRMED",
            attendanceStatus: "ABSENT",
            confirmedAt: new Date("2026-10-30T06:00:00+09:00"),
        },
    });
};

seed()
.catch((error) => {
    console.error(error);
})
.finally(async () => {
    await prisma.$disconnect();
});