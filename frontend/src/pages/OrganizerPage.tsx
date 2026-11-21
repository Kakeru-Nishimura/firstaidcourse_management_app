import { useEffect, useState } from "react";
import { editCourseStatus, getOrganizerCourses } from "../api/organizer";
import { useNavigate } from "react-router";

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
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const navigate = useNavigate();

  useEffect(() => {
    const getCourses = async () => {
      const result = await getOrganizerCourses();
      console.log(result.data);
      setCourses(result.data);
    };

    getCourses();
  }, []);

  const publishedHandler = async (
    id: string,
  ) => {
    setLoading(true);
    setError("");

    try {
        await editCourseStatus(id, "PUBLISHED");

        const result = await getOrganizerCourses();
        console.log(result.data);
        setCourses(result.data);
    }catch(error) {
        console.error(error);
        setError("公開に失敗しました");
    }finally {
        setLoading(false);
    }
  };

  const newCourseHandler = async () => {
    navigate('/organizer/new');
  };

  return (
    <>
      <div>
        <h1>主催者講習一覧ページ</h1>
        <button onClick={newCourseHandler}>新規講習作成</button>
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
                <button onClick={() => publishedHandler(course.id)}>
                    {loading ? "公開中・・・" : "公開"}
                </button>
            </div>
          ))}
        </div>
        <div>{error && <p>{error}</p>}</div>
      </div>
    </>
  );
}
