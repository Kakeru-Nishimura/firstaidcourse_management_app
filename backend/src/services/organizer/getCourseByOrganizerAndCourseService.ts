import { prisma } from "../../lib/prisma";

export const getCourseByOrganizerAndCourseService = async (
  organizerId: string,
  courseId: string,
) => {
  const getCourse = await prisma.course.findUnique({
    where: {
      // SQLのAND条件になる。
      id: courseId,
      organizerId,
    },
    select: {
      id: true,
      organizerId: true,
      title: true,
      description: true,
      venue: true,
      startsAt: true,
      endsAt: true,
      registrationDeadline: true,
      capacity: true,
      status: true,
      publishedAt: true,
    },
  });

  return getCourse;
};
