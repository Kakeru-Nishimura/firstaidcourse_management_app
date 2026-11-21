import { useEffect, useState } from "react";
import { deleteCourse, editCourseStatus, getOrganizerCourses } from "../api/organizer";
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
  const [deleteLoading, setDeleteLoading] = useState(false);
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
        console.log("公開成功");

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

  const deleteCourseHandler = async (
    id: string,
  ) => {
    setDeleteLoading(true);
    setError("");

    try {
        await deleteCourse(id);
        console.log("削除成功");

        const result = await getOrganizerCourses();
        console.log(result.data);
        setCourses(result.data);
    }catch(error) {
        console.error(error);
        setError("講習削除に失敗しました");
    }finally {
        setDeleteLoading(false);
    }
  };

  const registrationsHandler = async (
    id: string,
  ) => {
    navigate(`/course/${id}/registrations`);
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
                <button onClick={() => registrationsHandler(course.id)}>
                    申し込み一覧
                </button>
                <button onClick={() => deleteCourseHandler(course.id)}>
                    {deleteLoading ? "削除中・・・" : "削除"}
                </button>
            </div>
          ))}
        </div>
        <div>{error && <p>{error}</p>}</div>
      </div>
    </>
  );
}
