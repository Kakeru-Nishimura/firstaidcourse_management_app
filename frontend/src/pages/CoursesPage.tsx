import { useEffect, useState } from "react";
import { createRegistrations, getCourses } from "../api/course";
import { useNavigate } from "react-router";

type Course = {
  id: string;
  title: string;
  description: string;
  venue: string;
  capacity: number;
  startsAt: string;
  endsAt: string;
  registrationDeadline: string;
};

const courseDateFormat = new Intl.DateTimeFormat("ja-JP", {
  timeZone: "Asia/Tokyo",
  year: "numeric",
  month: "long",
  day: "numeric",
  weekday: "short",
});

const courseTimeFormat = new Intl.DateTimeFormat("ja-JP", {
  timeZone: "Asia/Tokyo",
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
});

const numberFormat = new Intl.NumberFormat("ja-JP");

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

  return (
    <main lang="ja" className="bg-linear-to-b from-slate-50 via-slate-50 to-white text-slate-900">
      <div className="mx-auto max-w-6xl px-4 pb-12 pt-7 sm:px-6 sm:pb-16 sm:pt-10 lg:px-8">
        <div className="mb-5 flex flex-wrap items-end justify-between gap-x-4 gap-y-2 sm:mb-7">
          <div>
            <h1 className="text-2xl leading-tight font-bold tracking-tight text-slate-950 sm:text-4xl">
              講習会一覧
            </h1>
            <p className="mt-2 text-sm text-slate-600">日時は日本時間（JST）で表示しています。</p>
          </div>
          {courses.length > 0 && (
            <p className="rounded-full border border-slate-200 bg-white px-3 py-1.5 text-sm text-slate-600">
              開催予定 <span className="ml-1 font-semibold text-blue-800">{numberFormat.format(courses.length)}件</span>
            </p>
          )}
        </div>

        {error && (
          <p role="alert" className="sticky top-3 z-10 mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-800">
            {error}
          </p>
        )}

        {courses.length === 0 ? (
          <p className="rounded-2xl border border-slate-200 bg-white px-5 py-12 text-center text-sm font-medium text-slate-600">
            現在表示できる講習会はありません。
          </p>
        ) : (
          <ul role="list" className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:gap-5 xl:grid-cols-3">
            {courses.map((course: Course) => {
              const startsAt = new Date(course.startsAt);
              const endsAt = new Date(course.endsAt);
              const deadline = new Date(course.registrationDeadline);
              const startDate = courseDateFormat.format(startsAt);
              const endDate = courseDateFormat.format(endsAt);

              return (
                <li key={course.id} className="flex min-w-0 flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm shadow-slate-900/5">
                  <div className="flex-1 p-5">
                    <h2 className="text-lg leading-snug font-bold wrap-anywhere text-slate-950">
                      {course.title}
                    </h2>
                    <p className="mt-2 text-sm leading-relaxed wrap-anywhere whitespace-pre-line text-slate-600">
                      {course.description}
                    </p>

                    <dl className="mt-5 space-y-3 text-sm">
                      <div className="rounded-xl border border-blue-100 bg-blue-50 px-3.5 py-3">
                        <dt className="text-xs font-semibold text-blue-800">開催日時</dt>
                        <dd className="mt-1.5 flex flex-wrap items-baseline gap-x-1 gap-y-1 font-semibold tabular-nums text-slate-900">
                          <time dateTime={course.startsAt}>
                            {startDate} <span className="whitespace-nowrap">{courseTimeFormat.format(startsAt)}</span>
                          </time>
                          <span className="inline-flex items-baseline gap-x-1">
                            <span>〜</span>
                            <time dateTime={course.endsAt}>
                              {startDate !== endDate && <>{endDate} </>}
                              <span className="whitespace-nowrap">{courseTimeFormat.format(endsAt)}</span>
                            </time>
                          </span>
                        </dd>
                      </div>
                      <div className="grid grid-cols-[4.25rem_minmax(0,1fr)] gap-x-2 leading-relaxed">
                        <dt className="text-slate-600">会場</dt>
                        <dd className="font-medium wrap-anywhere">{course.venue}</dd>
                      </div>
                      <div className="grid grid-cols-[4.25rem_minmax(0,1fr)] gap-x-2 leading-relaxed">
                        <dt className="text-slate-600">定員</dt>
                        <dd className="font-medium tabular-nums">{numberFormat.format(course.capacity)}名</dd>
                      </div>
                      <div className="grid grid-cols-[4.25rem_minmax(0,1fr)] gap-x-2 leading-relaxed">
                        <dt className="text-slate-600">申込締切</dt>
                        <dd className="font-medium tabular-nums">
                          <time dateTime={course.registrationDeadline}>
                            {courseDateFormat.format(deadline)} <span className="whitespace-nowrap">{courseTimeFormat.format(deadline)}</span>
                          </time>
                        </dd>
                      </div>
                    </dl>
                  </div>
                  <div className="border-t border-slate-100 px-5 py-4">
                    <button
                      type="button"
                      onClick={() => clickHandler(course.id)}
                      disabled={loading}
                      aria-label={loading ? undefined : `${course.title}に申し込む`}
                      className="min-h-11 w-full cursor-pointer rounded-lg bg-blue-700 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-blue-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700 disabled:cursor-wait disabled:bg-slate-200 disabled:text-slate-600"
                    >
                      {loading ? "申し込み中・・・" : "申し込む"}
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </main>
  );
}
