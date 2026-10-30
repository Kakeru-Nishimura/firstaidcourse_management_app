import { z } from 'zod';

export const registrationParamsSchema = z.object({
  registrationId: z.uuid(),
  courseId: z.uuid(),
});

export const registrationBodySchema = z.object({
  attendanceStatus: z.enum(["PRESENT", "ABSENT"]),
});
