import { useEffect, useState } from "react";
import { createRegistrations, getCourses } from "../api/course";
import { useNavigate } from "react-router";

export default function CoursesPage() {
  const [courses, setCourses] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  // 初期画面表示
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

  // 申し込みボタンでAPI呼ぶのと画面推移。setLoadingとdisabledで二重で押すの防止
  const clickHandler = async (courseId: string) => {
    setLoading(true);
    setError("");

    try {
      await createRegistrations(courseId);
      console.log("成功");

      navigate("/");
    } catch (error) {
      console.error(error);
      setError("申し込み失敗");
    } finally {
      setLoading(false);
    }
  };

  const userHandler = async () => {
    navigate('/home');
  };

  return (
    <div>
      <button onClick={userHandler}>ユーザー情報へ</button>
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
            <button onClick={() => clickHandler(course.id)} disabled={loading}>
              {loading ? "申し込み中・・・" : "申し込む"}
            </button>
          </div>
        ))}
      </div>
      <div>{error && <p>{error}</p>}</div>
    </div>
  );
}
