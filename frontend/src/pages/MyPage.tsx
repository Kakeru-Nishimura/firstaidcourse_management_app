import { useEffect, useState } from "react";
import { editRegistrationStatus, getMe } from "../api/me";
import { useNavigate } from "react-router";

type Registration = {
  id: true;
  userId: true;
  courseId: true;
  status: true;
  attendanceStatus: true;
  confirmedAt: true;
  user: {
    name: true;
    email: true;
  };
  course: {
    title: true;
    description: true;
    venue: true;
    startsAt: true;
    endsAt: true;
    registrationDeadline: true;
    capacity: true;
    status: true;
  };
};

export default function MyPage() {
  const [registration, setRegistration] = useState<Registration[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const navigate = useNavigate();

  useEffect(() => {
    const getUser = async () => {
      try {
        const result = await getMe();
        console.log(result.data);
        setRegistration(result.data);
      } catch (error) {
        console.error(error);
      }
    };

    getUser();
  }, []);

  const coursesHandler = async (courseId: string) => {
    navigate(`/course/${courseId}`);
  };

  const cancelHandler = async (id: string) => {
    setLoading(true);
    setError("");

    try {
      await editRegistrationStatus(id, "CANCELLED");

      const result = await getMe();
      console.log(result.data);
      setRegistration(result.data);
    } catch (error) {
      console.error(error);
      setError("キャンセルに失敗しました");
    } finally {
      setLoading(false);
    }
  };

  if (!registration) return <p>申し込みが存在しません</p>;

  return (
    <>
      <div>
        {registration.map((registrations: any) => (
          <div>
            <div>
              <h1>Myページ</h1>
              <h1>{registrations.user.name}</h1>
            </div>
            <div key={registrations.Id}>
              <h2>{registrations.course.title}</h2>
              <p>{registrations.course.description}</p>
              <p>{registrations.course.venue}</p>
              <p>{registrations.course.capacity}</p>
              <p>{registrations.status}</p>
              <p>{registrations.attendanceStatus}</p>
              <p>{registrations.course.startsAt}</p>
              <p>{registrations.course.endsAt}</p>
              <p>{registrations.course.registrationDeadline}</p>
              <button onClick={() => cancelHandler(registrations.id)}>
                {loading ? "キャンセル中" : "キャンセル"}
              </button>
              <button onClick={() => coursesHandler(registrations.courseId)}>
                詳細
              </button>
            </div>
          </div>
        ))}
      </div>
      <div>{error && <p>{error}</p>}</div>
    </>
  );
}
