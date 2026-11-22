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
  status: "DRAFT" | "PUBLISHED";
  publishedAt: string | null;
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

const actionClass =
  "min-h-11 min-w-0 cursor-pointer rounded-lg border px-3 py-2.5 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 disabled:cursor-not-allowed disabled:border-slate-200 disabled:bg-slate-100 disabled:text-slate-600 sm:min-w-24";
const dateLabelClass = "text-xs font-medium text-slate-600";
const dateValueClass = "mt-1 text-sm font-semibold tabular-nums";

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

  const publishedCount = courses.filter((course) => course.status === "PUBLISHED").length;
  const isUpdating = loading || deleteLoading;

  return (
    <main lang="ja" className="bg-linear-to-b from-slate-50 via-slate-50 to-white text-slate-900">
      <div className="mx-auto max-w-6xl px-4 pt-7 pb-12 sm:px-6 sm:pt-10 sm:pb-16 lg:px-8">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-x-6 gap-y-4 sm:mb-8">
          <div>
            <h1 className="text-2xl leading-tight font-bold tracking-tight text-slate-950 sm:text-4xl">
              主催者用管理画面
            </h1>
            <p className="mt-2 text-sm text-slate-600">日時は日本時間（JST）で表示しています。</p>
          </div>
          <button
            type="button"
            onClick={newCourseHandler}
            className="inline-flex min-h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-blue-700 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-blue-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700 sm:w-auto"
          >
            <span aria-hidden="true" className="text-lg leading-none">+</span>
            講習会を新規作成
          </button>
        </div>

        {error && (
          <p role="alert" className="sticky top-3 z-10 mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-800">
            {error}
          </p>
        )}

        <section aria-labelledby="organizer-courses-heading">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
            <h2 id="organizer-courses-heading" className="text-lg font-bold text-slate-950 sm:text-xl">
              講習会一覧
            </h2>
            <dl className="flex flex-wrap gap-2 text-xs">
              <div className="flex items-center gap-1.5 rounded-full border border-blue-200 bg-blue-50 px-2.5 py-1 text-blue-800">
                <dt>公開済み</dt>
                <dd className="font-semibold tabular-nums">{numberFormat.format(publishedCount)}件</dd>
              </div>
              <div className="flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-2.5 py-1 text-slate-700">
                <dt>下書き</dt>
                <dd className="font-semibold tabular-nums">{numberFormat.format(courses.length - publishedCount)}件</dd>
              </div>
            </dl>
          </div>

          {courses.length === 0 ? (
            <p className="rounded-2xl border border-slate-200 bg-white px-5 py-12 text-center text-sm font-medium text-slate-600">
              まだ講習会が作成されていません。
            </p>
          ) : (
            <ul role="list" className="space-y-4">
              {courses.map((course) => {
                const isPublished = course.status === "PUBLISHED";
                const startsAt = new Date(course.startsAt);
                const endsAt = new Date(course.endsAt);
                const deadline = new Date(course.registrationDeadline);
                const publishedAt = course.publishedAt ? new Date(course.publishedAt) : null;
                const startDate = courseDateFormat.format(startsAt);
                const endDate = courseDateFormat.format(endsAt);

                return (
                  <li key={course.id} className="rounded-2xl border border-slate-200 bg-white shadow-sm shadow-slate-900/5">
                    <div className="p-5 sm:px-6">
                      <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-2">
                        <h3 className="min-w-0 text-lg leading-snug font-bold wrap-anywhere text-slate-950">
                          {course.title}
                        </h3>
                        <span
                          className={`inline-flex shrink-0 items-center rounded-full border px-2.5 py-1 text-xs font-semibold ${isPublished ? "border-blue-200 bg-blue-50 text-blue-800" : "border-slate-200 bg-slate-100 text-slate-700"}`}
                        >
                          {isPublished ? "公開済み" : "下書き"}
                        </span>
                      </div>
                      <p className="mt-2 max-w-[76ch] text-sm leading-relaxed wrap-anywhere whitespace-pre-line text-slate-600">
                        {course.description}
                      </p>

                      <dl className="mt-4 grid grid-cols-[minmax(0,2fr)_minmax(0,1fr)] gap-x-4 gap-y-3 rounded-xl border border-slate-100 bg-slate-50 p-3.5 sm:grid-cols-2 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)_minmax(0,0.42fr)_repeat(2,minmax(0,1fr))]">
                        <div className="col-span-2 sm:col-span-1">
                          <dt className={dateLabelClass}>開催日時</dt>
                          <dd className={`${dateValueClass} flex flex-wrap items-baseline gap-x-1 gap-y-1`}>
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
                        <div>
                          <dt className={dateLabelClass}>会場</dt>
                          <dd className="mt-1 text-sm font-semibold wrap-anywhere">{course.venue}</dd>
                        </div>
                        <div>
                          <dt className={dateLabelClass}>定員</dt>
                          <dd className={dateValueClass}>{numberFormat.format(course.capacity)}名</dd>
                        </div>
                        <div className="col-span-2 sm:col-span-1">
                          <dt className={dateLabelClass}>申込締切</dt>
                          <dd className={dateValueClass}>
                            <time dateTime={course.registrationDeadline}>
                              {courseDateFormat.format(deadline)} <span className="whitespace-nowrap">{courseTimeFormat.format(deadline)}</span>
                            </time>
                          </dd>
                        </div>
                        <div className="col-span-2 sm:col-span-1">
                          <dt className={dateLabelClass}>公開日時</dt>
                          <dd className={dateValueClass}>
                            {publishedAt ? (
                              <time dateTime={course.publishedAt ?? undefined}>
                                {courseDateFormat.format(publishedAt)} <span className="whitespace-nowrap">{courseTimeFormat.format(publishedAt)}</span>
                              </time>
                            ) : (
                              <span className="text-slate-600">未公開</span>
                            )}
                          </dd>
                        </div>
                      </dl>
                    </div>

                    <div className="grid grid-cols-2 gap-2 border-t border-slate-100 px-5 py-3 sm:flex sm:flex-wrap sm:justify-end sm:px-6">
                      <button
                        type="button"
                        onClick={() => registrationsHandler(course.id)}
                        aria-label={`${course.title}の申込者一覧`}
                        className={`${actionClass} col-span-2 border-blue-200 bg-blue-50 text-blue-800 hover:bg-blue-100 focus-visible:outline-blue-700`}
                      >
                        申込者一覧
                      </button>
                      <button
                        type="button"
                        onClick={() => publishedHandler(course.id)}
                        disabled={isUpdating || isPublished}
                        aria-label={loading && !isPublished ? undefined : `${course.title}を公開する`}
                        className={`${actionClass} border-slate-300 bg-white text-slate-800 hover:bg-slate-100 focus-visible:outline-blue-700`}
                      >
                        {loading && !isPublished ? "公開中・・・" : "公開する"}
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteCourseHandler(course.id)}
                        disabled={isUpdating}
                        aria-label={deleteLoading ? undefined : `${course.title}を削除`}
                        className={`${actionClass} border-red-200 bg-white text-red-800 hover:bg-red-50 focus-visible:outline-red-700`}
                      >
                        {deleteLoading ? "削除中・・・" : "削除"}
                      </button>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      </div>
    </main>
  );
}
