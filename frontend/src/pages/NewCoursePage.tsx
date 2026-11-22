import { useState, type FormEvent } from "react";
import { createCourse } from "../api/organizer";
import { useNavigate } from "react-router";

const labelClass = "mb-1.5 block text-sm font-semibold text-slate-900";
const fieldClass =
    "min-h-11 w-full min-w-0 rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-base text-slate-950 placeholder:text-slate-500 focus-visible:border-blue-700 focus-visible:outline-2 focus-visible:outline-blue-700";
const buttonClass =
    "min-h-11 cursor-pointer rounded-lg border px-5 py-2.5 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700";

export default function NewCoursePage () {
    const [title, setTitle] = useState("");
    const [description, setDescription] = useState("");
    const [venue, setVenue] = useState("");
    const [startsAt, setStartsAt] = useState("");
    const [endsAt, setEndsAt] = useState("");
    const [registrationDeadline, setRegistrationDeadline] = useState("");
    const [capacity, setCapacity] = useState(0);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");


    const navigate = useNavigate();

    const submitHandler = async (e: FormEvent<HTMLElement>) => {
        e.preventDefault();

        setLoading(true);
        setError("");

        try {
            await createCourse(
            title,
            description,
            venue,
            new Date(startsAt).toISOString(),
            new Date(endsAt).toISOString(),
            new Date(registrationDeadline).toISOString(),
            capacity,
        );
            console.log("新規作成成功");

            navigate('/organizer');
        }catch(error) {
            console.error(error);
            setError("新規講習の作成に失敗しました");
        }finally {
            setLoading(false);
        }
    };

    const clickHandler = async () => {
        navigate('/organizer');
    };

    return (
        <main lang="ja" className="bg-linear-to-b from-slate-50 via-slate-50 to-white text-slate-900">
            <div className="mx-auto max-w-6xl px-4 pt-7 pb-12 sm:px-6 sm:pt-10 sm:pb-16 lg:px-8">
                <div className="mb-5 sm:mb-7">
                    <h1 className="text-2xl leading-tight font-bold tracking-tight text-slate-950 sm:text-4xl">
                        講習会の新規作成
                    </h1>
                    <p className="mt-2 text-sm text-slate-600">
                        下書きを保存したあと、主催者用管理画面から公開できます。
                    </p>
                </div>

                {error && (
                    <p role="alert" className="sticky top-3 z-10 mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-800">
                        {error}
                    </p>
                )}

                <form onSubmit={submitHandler} method="POST" className="rounded-2xl border border-slate-200 bg-white shadow-sm shadow-slate-900/5">
                    <div className="grid lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]">
                        <section aria-labelledby="course-info-heading" className="min-w-0">
                            <div className="rounded-t-2xl border-b border-blue-100 bg-blue-50 px-5 py-4 sm:px-6 lg:rounded-tr-none">
                                <h2 id="course-info-heading" className="text-lg font-bold text-blue-950">基本情報</h2>
                            </div>
                            <div className="space-y-4 p-5 sm:p-6">
                                <div>
                                    <label htmlFor="title" className={labelClass}>講習名</label>
                                    <input
                                        id="title"
                                        type="text"
                                        name="title"
                                        placeholder="例：普通救命講習Ⅰ"
                                        value={title}
                                        onChange={(e) => setTitle(e.target.value)}
                                        required
                                        className={fieldClass}
                                    />
                                </div>
                                <div>
                                    <label htmlFor="venue" className={labelClass}>会場</label>
                                    <input
                                        id="venue"
                                        type="text"
                                        name="venue"
                                        placeholder="例：中央消防署 2階 研修室"
                                        value={venue}
                                        onChange={(e) => setVenue(e.target.value)}
                                        required
                                        className={fieldClass}
                                    />
                                </div>
                                <div>
                                    <label htmlFor="description" className={labelClass}>講習の説明</label>
                                    <textarea
                                        id="description"
                                        name="description"
                                        rows={5}
                                        placeholder="講習内容や当日の持ち物などを入力"
                                        value={description}
                                        onChange={(e) => setDescription(e.target.value)}
                                        required
                                        className={`${fieldClass} block resize-y leading-relaxed`}
                                    />
                                </div>
                            </div>
                        </section>

                        <section aria-labelledby="course-schedule-heading" className="min-w-0 lg:border-l lg:border-slate-200">
                            <div className="border-y border-blue-100 bg-blue-50 px-5 py-4 sm:px-6 lg:rounded-tr-2xl lg:border-t-0">
                                <h2 id="course-schedule-heading" className="text-lg font-bold text-blue-950">開催・申込設定</h2>
                            </div>
                            <div className="space-y-4 p-5 sm:p-6">
                                <p id="course-timezone-note" className="text-sm text-slate-600">
                                    入力した日時は、端末のタイムゾーンで扱われます。
                                </p>
                                <div>
                                    <label htmlFor="startsAt" className={labelClass}>開始日時</label>
                                    <input
                                        id="startsAt"
                                        type="datetime-local"
                                        name="startsAt"
                                        aria-describedby="course-timezone-note"
                                        value={startsAt}
                                        onChange={(e) => setStartsAt(e.target.value)}
                                        required
                                        className={fieldClass}
                                    />
                                </div>
                                <div>
                                    <label htmlFor="endsAt" className={labelClass}>終了日時</label>
                                    <input
                                        id="endsAt"
                                        type="datetime-local"
                                        name="endsAt"
                                        aria-describedby="course-timezone-note"
                                        value={endsAt}
                                        onChange={(e) => setEndsAt(e.target.value)}
                                        required
                                        className={fieldClass}
                                    />
                                </div>
                                <div>
                                    <label htmlFor="registrationDeadline" className={labelClass}>申込締切</label>
                                    <input
                                        id="registrationDeadline"
                                        type="datetime-local"
                                        name="registrationDeadline"
                                        aria-describedby="course-timezone-note deadline-hint"
                                        value={registrationDeadline}
                                        onChange={(e) => setRegistrationDeadline(e.target.value)}
                                        required
                                        className={fieldClass}
                                    />
                                    <p id="deadline-hint" className="mt-1.5 text-xs text-slate-600">開始日時より前に設定してください。</p>
                                </div>
                                <div className="max-w-44">
                                    <label htmlFor="capacity" className={labelClass}>定員</label>
                                    <div className="relative">
                                        <input
                                            id="capacity"
                                            type="number"
                                            name="capacity"
                                            inputMode="numeric"
                                            aria-describedby="capacity-hint"
                                            value={capacity}
                                            onChange={(e) => setCapacity(Number(e.target.value))}
                                            required
                                            className={`${fieldClass} pr-12`}
                                        />
                                        <span aria-hidden="true" className="pointer-events-none absolute inset-y-0 right-4 flex items-center text-sm text-slate-600">
                                            名
                                        </span>
                                    </div>
                                    <p id="capacity-hint" className="mt-1.5 text-xs text-slate-600">1名以上</p>
                                </div>
                            </div>
                        </section>
                    </div>

                    <div className="flex flex-wrap justify-end gap-2 rounded-b-2xl border-t border-slate-200 bg-slate-50 px-5 py-4 sm:px-6">
                        <button
                            type="button"
                            onClick={clickHandler}
                            className={`${buttonClass} flex-1 border-slate-300 bg-white text-slate-700 hover:bg-slate-100 sm:flex-none`}
                        >
                            キャンセル
                        </button>
                        <button
                            type="submit"
                            disabled={loading}
                            className={`${buttonClass} flex-1 border-blue-700 bg-blue-700 text-white hover:bg-blue-800 disabled:cursor-wait disabled:border-slate-200 disabled:bg-slate-200 disabled:text-slate-600 sm:flex-none`}
                        >
                            {loading ? "作成中・・・" : "下書きを作成"}
                        </button>
                    </div>
                </form>
            </div>
        </main>
    );
}
