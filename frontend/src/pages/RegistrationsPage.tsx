import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router";
import { getRegistrations } from "../api/organizer";

type Registration =  {
    id: string,
    courseId: string,
    userId: string,
    status: "CONFIRMED" | "CANCELLED",
    attendanceStatus: "UNRECORDED" | "PRESENT" | "ABSENT",
    confirmedAt: string,
    user: {
            name: string,
            email: string,
        },
};

const dateTimeFormat = new Intl.DateTimeFormat("ja-JP", {
    timeZone: "Asia/Tokyo",
    year: "numeric",
    month: "long",
    day: "numeric",
    weekday: "short",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
});

const numberFormat = new Intl.NumberFormat("ja-JP");
const badgeClass = "inline-flex w-fit items-center rounded-full border px-2.5 py-1 text-xs font-semibold";
const mobileLabelClass = "mb-1.5 block text-xs font-medium text-slate-600 md:hidden";
const cellClass = "min-w-0 text-sm md:px-3 md:py-4 md:align-middle lg:px-5";

export default function RegistrationsPage () {
    const [registrations, setRegistrations] = useState<Registration[]>([]);

    const { courseId } = useParams();
    const navigate = useNavigate();

    useEffect(() => {
        if(!courseId) return;

        const getResult = async () => {
            const result = await getRegistrations(courseId);
            console.log(result.data);
            setRegistrations(result.data);
        };

        getResult();
    }, [courseId])

    const returnHandler = async () => {
        navigate('/organizer');
    };

    const confirmedCount = registrations.filter((registration) => registration.status === "CONFIRMED").length;

    return (
        <main lang="ja" className="bg-linear-to-b from-slate-50 via-slate-50 to-white text-slate-900">
            <div className="mx-auto max-w-6xl px-4 pt-7 pb-12 sm:px-6 sm:pt-10 sm:pb-16 lg:px-8">
                <div className="mb-5 flex flex-wrap items-center justify-between gap-x-5 gap-y-3 sm:mb-7">
                    <h1 className="text-2xl leading-tight font-bold tracking-tight text-slate-950 sm:text-4xl">
                        申込者一覧
                    </h1>
                    <button
                        type="button"
                        onClick={returnHandler}
                        className="inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700 sm:px-4"
                    >
                        <span aria-hidden="true">←</span>
                        管理画面に戻る
                    </button>
                </div>

                <dl className="mb-5 grid grid-cols-[0.95fr_0.95fr_1.1fr] divide-x divide-slate-200 rounded-2xl border border-slate-200 bg-white py-3 shadow-sm shadow-slate-900/5 sm:grid-cols-3 sm:py-4">
                    <div className="px-2.5 sm:px-6">
                        <dt className="text-xs font-medium text-slate-600">申込総数</dt>
                        <dd className="mt-1 text-xl font-bold tabular-nums text-slate-950 sm:text-2xl">
                            {numberFormat.format(registrations.length)}<span className="ml-1 text-xs font-medium">件</span>
                        </dd>
                    </div>
                    <div className="px-2.5 sm:px-6">
                        <dt className="text-xs font-medium text-slate-600">申込済み</dt>
                        <dd className="mt-1 text-xl font-bold tabular-nums text-blue-800 sm:text-2xl">
                            {numberFormat.format(confirmedCount)}<span className="ml-1 text-xs font-medium">件</span>
                        </dd>
                    </div>
                    <div className="px-2.5 sm:px-6">
                        <dt className="text-xs font-medium text-slate-600">キャンセル済み</dt>
                        <dd className="mt-1 text-xl font-bold tabular-nums text-slate-700 sm:text-2xl">
                            {numberFormat.format(registrations.length - confirmedCount)}<span className="ml-1 text-xs font-medium">件</span>
                        </dd>
                    </div>
                </dl>

                {registrations.length === 0 ? (
                    <p className="rounded-2xl border border-slate-200 bg-white px-5 py-12 text-center text-sm font-medium text-slate-600">
                        この講習会への申し込みはまだありません。
                    </p>
                ) : (
                    <>
                        <p className="mb-3 text-sm text-slate-600 sm:text-right">申込日時は日本時間（JST）で表示</p>
                        <div className="md:overflow-hidden md:rounded-2xl md:border md:border-slate-200 md:bg-white md:shadow-sm md:shadow-slate-900/5">
                            <table role="table" className="block w-full text-left md:table md:table-fixed">
                                <caption className="sr-only">講習会の申込者と出欠状況</caption>
                                <thead role="rowgroup" className="sr-only bg-blue-50 text-xs font-semibold text-blue-950 md:not-sr-only md:table-header-group">
                                    <tr role="row">
                                        <th role="columnheader" scope="col" className="w-[37%] px-3 py-3 lg:px-5">申込者</th>
                                        <th role="columnheader" scope="col" className="w-[19%] px-3 py-3 lg:px-5">申込状況</th>
                                        <th role="columnheader" scope="col" className="w-[15%] px-3 py-3 lg:px-5">出欠</th>
                                        <th role="columnheader" scope="col" className="w-[29%] px-3 py-3 lg:px-5">申込日時</th>
                                    </tr>
                                </thead>
                                <tbody role="rowgroup" className="grid gap-3 md:table-row-group">
                                    {registrations.map((registration) => {
                                        const isCancelled = registration.status === "CANCELLED";
                                        

                                        return (
                                            <tr
                                                key={registration.id}
                                                role="row"
                                                className="grid grid-cols-2 gap-x-3 gap-y-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm shadow-slate-900/5 md:table-row md:rounded-none md:border-0 md:border-t md:border-t-slate-200 md:p-0 md:shadow-none"
                                            >
                                                <th role="rowheader" scope="row" className={`${cellClass} col-span-2 border-b border-slate-100 pb-3 text-left font-normal md:border-b-0`}>
                                                    <p className="font-semibold wrap-anywhere text-slate-950">{registration.user.name}</p>
                                                    <p className="mt-0.5 text-xs wrap-anywhere text-slate-600">{registration.user.email}</p>
                                                </th>
                                                <td role="cell" className={cellClass}>
                                                    <span aria-hidden="true" className={mobileLabelClass}>申込状況</span>
                                                    <span className={`${badgeClass} ${isCancelled ? "border-slate-200 bg-slate-100 text-slate-700" : "border-blue-200 bg-blue-50 text-blue-800"}`}>
                                                        {isCancelled ? "キャンセル済み" : "申込済み"}
                                                    </span>
                                                </td>
                                                <td role="cell" className={`${cellClass} col-span-2`}>
                                                    <span aria-hidden="true" className={mobileLabelClass}>申込日時</span>
                                                    <time dateTime={registration.confirmedAt} className="font-medium tabular-nums text-slate-800">
                                                        {dateTimeFormat.format(new Date(registration.confirmedAt))}
                                                    </time>
                                                </td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>
                    </>
                )}
            </div>
        </main>
    );
}
