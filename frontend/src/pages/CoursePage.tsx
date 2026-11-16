import { useEffect, useState } from "react";
import { getCourses } from "../api/course";
import { Link, useNavigate } from "react-router";

export default function CoursePage() {
  const [courses, setCourses] = useState([]);
  //const navigate = useNavigate();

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
          <div key={course.id}>
            <h2>{course.title}</h2>
            <p>{course.description}</p>
            <p>{course.venue}</p>
            <p>{course.capacity}</p>
            <p>{course.startsAt}</p>
            <p>{course.endsAt}</p>
            <p>{course.registrationDeadline}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
