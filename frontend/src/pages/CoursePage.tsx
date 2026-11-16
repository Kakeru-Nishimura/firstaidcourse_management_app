import { useEffect, useState } from "react";
import { getCourses } from "../api/course";

export default function CoursePage() {
  const [courses, setCourses] = useState([]);
  
  useEffect(() => {
    const getResult = async () => {
      try {
        const result = await getCourses();
        console.log(result);
        setCourses(result.data);
      } catch (error) {
        console.error(error);
      }
    };
    getResult();
  }, []);

  return (
    <div>
      <div>
        {courses.map((course: any) => (
          <p key={course.id}>
            {course.title}
            {course.description}
            {course.venue}
            {course.capacity}
            {course.startsAt}
            {course.endsAt}
            {course.registrationDeadline}
          </p>
        ))}
      </div>
    </div>
  );
}
