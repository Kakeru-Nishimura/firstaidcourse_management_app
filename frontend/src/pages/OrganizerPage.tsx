import { useEffect, useState } from "react";
import { getOrganizerCourses } from "../api/organizer";

type Courses = {
  id: string;
  organizerId: string;
  title: string;
  description: string;
  venue: string;
  startsAt: string;
  endsAt: string;
  registrationDeadline: string;
  capacity: number;
  status: string;
  publishedAt: string;
};

export default function OrganizerPage() {
  const [courses, setCourses] = useState<Courses[]>([]);

  useEffect(() => {
    const getCourses = async () => {
      const result = await getOrganizerCourses();
      console.log(result.data);
      setCourses(result.data);
    };

    getCourses();
  }, []);

  return (
    <>
      <div>
        <h1>主催者講習一覧ページ</h1>
        <div>
          {courses.map((course: any) => (
            <div>
                <p>{course.title}</p>
                <p>{course.description}</p>
                <p>{course.venue}</p>
                <p>{course.capacity}</p>
                <p>{course.status}</p>
                <p>{course.publishedAt}</p>
                <p>{course.startsAt}</p>
                <p>{course.endsAt}</p>
                <p>{course.registrationDeadline}</p>
            </div>
          ))}
        </div>
      </div>
    </>
  );
}
