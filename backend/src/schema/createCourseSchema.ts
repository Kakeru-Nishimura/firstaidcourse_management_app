import { z } from 'zod';

export const createCourseSchema = z.object({
    title: z.string().trim().min(1).max(100),
    description: z.string().trim().min(1).max(2000),
    venue: z.string().trim().min(1).max(100),
    // transform = 値を別の形式に変換する。 
    // offset = タイムゾーンのオフセットを許可
    // iso.datetime = 入力値が ISO 8601形式の日時文字列か検証する。2026-11-01T09:00:00Z　こういう文字列
    startsAt: z.iso.datetime({ offset: true }).transform((date) => new Date(date)),
    endsAt: z.iso.datetime({ offset: true }).transform((date) => new Date(date)),
    registrationDeadline: z.iso.datetime({ offset: true }).transform((date) => new Date(date)),
    capacity: z.number().int().min(1),
})
// refine = 値が条件を満たすのか追加で検証している。 
// ends_at > starts_at
.refine(
    (date) => new Date(date.endsAt) > new Date(date.startsAt),
)
// starts_at > registration_deadline
.refine(
    (date) => new Date(date.startsAt) > new Date(date.registrationDeadline),
)