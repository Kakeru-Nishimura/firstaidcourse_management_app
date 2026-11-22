import { useEffect, useState } from "react";
import { Link } from "react-router";
import { editRegistrationStatus, getMe } from "../api/me";

type Registration = {
  id: string;
  userId: string;
  courseId: string;
  status: "CONFIRMED" | "CANCELLED";
  attendanceStatus: string;
  confirmedAt: string;
  user: {
    name: string;
    email: string;
  };
  course: {
    title: string;
    description: string;
    venue: string;
    startsAt: string;
    endsAt: string;
    registrationDeadline: string;
    capacity: number;
    status: string;
  };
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

export default function MyPage() {
  const [registration, setRegistration] = useState<Registration[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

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

  const entries = registration ?? [];
  const applicant = entries[0]?.user;
  const confirmedCount = entries.filter((entry) => entry.status === "CONFIRMED").length;

  return (
    <main lang="ja" className="bg-linear-to-b from-slate-50 via-slate-50 to-white text-slate-900">
      <div className="mx-auto max-w-6xl px-4 pt-7 pb-12 sm:px-6 sm:pt-10 sm:pb-16 lg:px-8">
        <h1 className="mb-5 text-2xl leading-tight font-bold tracking-tight text-slate-950 sm:mb-7 sm:text-4xl">
          マイページ
        </h1>

        {applicant && (
          <div className="mb-7 grid gap-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm shadow-slate-900/5 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center sm:px-6">
            <dl className="min-w-0">
              <dt className="text-xs font-medium text-slate-600">申込者</dt>
              <dd className="mt-1 text-lg font-bold wrap-anywhere text-slate-950">{applicant.name}</dd>
            </dl>
            <dl className="grid grid-cols-2 divide-x divide-slate-200 border-t border-slate-100 pt-3 sm:border-t-0 sm:pt-0">
              <div className="pr-3 sm:min-w-30 sm:px-4">
                <dt className="text-xs font-medium text-slate-600">申込済み</dt>
                <dd className="mt-1 text-lg font-semibold tabular-nums text-blue-800">
                  {numberFormat.format(confirmedCount)}<span className="ml-1 text-xs font-medium">件</span>
                </dd>
              </div>
              <div className="pl-3 sm:min-w-30 sm:pl-4">
                <dt className="text-xs font-medium text-slate-600">キャンセル済み</dt>
                <dd className="mt-1 text-lg font-semibold tabular-nums text-slate-700">
                  {numberFormat.format(entries.length - confirmedCount)}<span className="ml-1 text-xs font-medium">件</span>
                </dd>
              </div>
            </dl>
          </div>
        )}

        {error && (
          <p role="alert" className="sticky top-3 z-10 mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-800">
            {error}
          </p>
        )}

        <section aria-labelledby="registration-history-heading">
          <div className="mb-4 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
            <h2 id="registration-history-heading" className="text-lg font-bold text-slate-950 sm:text-xl">
              申し込み履歴
            </h2>
            {entries.length > 0 && <p className="text-sm text-slate-600">日時は日本時間（JST）で表示</p>}
          </div>

          {entries.length === 0 ? (
            <div className="rounded-2xl border border-slate-200 bg-white px-5 py-10 text-center">
              <p className="text-sm font-medium text-slate-600">表示できる申し込みはありません。</p>
              <Link
                to="/"
                className="mt-2 inline-flex min-h-11 items-center rounded-lg px-3 text-sm font-semibold text-blue-800 underline underline-offset-4 hover:bg-blue-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
              >
                講習会一覧を見る
              </Link>
            </div>
          ) : (
            <ul role="list" className="space-y-4">
              {entries.map((entry) => {
                const { course } = entry;
                const isCancelled = entry.status === "CANCELLED";
                const startsAt = new Date(course.startsAt);
                const endsAt = new Date(course.endsAt);
                const deadline = new Date(course.registrationDeadline);
                const startDate = courseDateFormat.format(startsAt);
                const endDate = courseDateFormat.format(endsAt);

                return (
                  <li key={entry.id} className="rounded-2xl border border-slate-200 bg-white shadow-sm shadow-slate-900/5">
                    <div className="p-5 sm:px-6">
                      <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-2">
                        <h3 className="min-w-0 text-lg leading-snug font-bold wrap-anywhere text-slate-950">
                          {course.title}
                        </h3>
                        <span
                          className={`inline-flex shrink-0 items-center rounded-full border px-2.5 py-1 text-xs font-semibold ${isCancelled ? "border-slate-200 bg-slate-100 text-slate-700" : "border-blue-200 bg-blue-50 text-blue-800"}`}
                        >
                          {isCancelled ? "キャンセル済み" : "申込済み"}
                        </span>
                      </div>
                      <p className="mt-2 max-w-[72ch] text-sm leading-relaxed wrap-anywhere whitespace-pre-line text-slate-600">
                        {course.description}
                      </p>

                      <dl className="mt-4 grid grid-cols-[minmax(0,2fr)_minmax(0,1fr)] gap-x-4 gap-y-3 rounded-xl border border-slate-100 bg-slate-50 p-3.5 sm:grid-cols-2 lg:grid-cols-[minmax(0,1.45fr)_minmax(0,1fr)_minmax(0,0.5fr)_minmax(0,1.05fr)]">
                        <div className="col-span-2 min-w-0 sm:col-span-1">
                          <dt className="text-xs font-medium text-slate-600">開催日時</dt>
                          <dd className="mt-1 flex flex-wrap items-baseline gap-x-1 gap-y-1 text-sm font-semibold tabular-nums">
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
                        <div className="min-w-0">
                          <dt className="text-xs font-medium text-slate-600">会場</dt>
                          <dd className="mt-1 text-sm font-semibold wrap-anywhere">{course.venue}</dd>
                        </div>
                        <div className="min-w-0">
                          <dt className="text-xs font-medium text-slate-600">定員</dt>
                          <dd className="mt-1 text-sm font-semibold tabular-nums">{numberFormat.format(course.capacity)}名</dd>
                        </div>
                        <div className="col-span-2 min-w-0 sm:col-span-1">
                          <dt className="text-xs font-medium text-slate-600">申込締切</dt>
                          <dd className="mt-1 text-sm font-semibold tabular-nums">
                            <time dateTime={course.registrationDeadline}>
                              {courseDateFormat.format(deadline)} <span className="whitespace-nowrap">{courseTimeFormat.format(deadline)}</span>
                            </time>
                          </dd>
                        </div>
                      </dl>
                    </div>
                    <div className="flex justify-end border-t border-slate-100 px-5 py-3 sm:px-6">
                      <button
                        type="button"
                        onClick={() => cancelHandler(entry.id)}
                        disabled={loading || isCancelled}
                        aria-label={loading && !isCancelled ? undefined : `${course.title}の申し込みをキャンセル`}
                        className="min-h-11 w-full cursor-pointer rounded-lg border border-red-200 bg-white px-4 py-2.5 text-sm font-semibold text-red-800 transition-colors hover:bg-red-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-700 disabled:cursor-not-allowed disabled:border-slate-200 disabled:bg-slate-100 disabled:text-slate-600 sm:w-auto sm:min-w-36"
                      >
                        {loading && !isCancelled ? "キャンセル中" : "キャンセル"}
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
