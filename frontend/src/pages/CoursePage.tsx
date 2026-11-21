import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router";
import { getCourseById } from "../api/course";

type Course = {
  courseId: string;
  title: string;
  description: string;
  venue: string;
  startsAt: string;
  endsAt: string;
};

export default function CoursePage() {
  // 1件データを取得して、状態管理する時、Courseまたはnull
  const [course, setCourse] = useState<Course | null>(null);
  const navigate = useNavigate();
  const { courseId } = useParams();

  // 初期画面表示
  useEffect(() => {
    if (!courseId) return;

    const getResult = async () => {
      try {
        const result = await getCourseById(courseId);
        console.log("API取得", result);
        setCourse(result.data);
      } catch (error) {
        console.error(error);
      }
    };
    getResult();
  }, [courseId]);

  const userReturnHandler = async () => {
    navigate("/home");
  };

  const courseReturnHandler = async () => {
    navigate("/");
  };

  if (!courseId) return <p>講習IDが存在しません・・・</p>;
  if (!course) return <p>講習が存在しません</p>;

  return (
    <>
      <div>
        <div>
            <button onClick={userReturnHandler}>ユーザー情報へ戻る</button>
        </div>
        <div>
            <button onClick={courseReturnHandler}>講習一覧へ戻る</button>
        </div>
      </div>
      <div>
        <h2>{course.title}</h2>
        <h2>{course.description}</h2>
        <h2>{course.venue}</h2>
        <h2>{course.startsAt}</h2>
        <h2>{course.endsAt}</h2>
      </div>
    </>
  );
}
