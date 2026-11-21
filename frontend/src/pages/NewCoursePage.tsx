import { useState, type FormEvent } from "react";
import { createCourse } from "../api/organizer";
import { useNavigate } from "react-router";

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
        <>
            <div>
                <h1>新規講習作成ページ</h1>
                <button onClick={clickHandler}>キャンセル</button>
                <div>
                    <form onSubmit={submitHandler} method="POST">
                        <div>
                            <label htmlFor="title">講習名：</label>
                            <input type="text" name="title" placeholder="講習名" value={title} onChange={(e) => setTitle(e.target.value)} required />
                        </div>
                        <div>
                            <label htmlFor="description">説明欄：</label>
                            <input type="text" name="description" placeholder="説明" value={description} onChange={(e) => setDescription(e.target.value)} required />
                        </div>
                        <div>
                            <label htmlFor="venue">会場：</label>
                            <input type="text" name="venue" placeholder="会場名" value={venue} onChange={(e) => setVenue(e.target.value)} required />
                        </div>
                        <div>
                            <label htmlFor="startsAt">開始時間：</label>
                            <input type="datetime-local" name="startsAt" placeholder="開始日時" value={startsAt} onChange={(e) => setStartsAt(e.target.value)} required />
                        </div>
                        <div>
                            <label htmlFor="endsAt">終了時間：</label>
                            <input type="datetime-local" name="endsAt" placeholder="終了日時" value={endsAt} onChange={(e) => setEndsAt(e.target.value)} required />
                        </div>
                        <div>
                            <label htmlFor="registrationDeadline">申し込み期限：</label>
                            <input type="datetime-local" name="registrationDeadline" placeholder="締切日時" value={registrationDeadline} onChange={(e) => setRegistrationDeadline(e.target.value)} required />
                        </div>
                        <div>
                            <label htmlFor="capacity">人数：</label>
                            <input type="number" name="capacity" placeholder="人数制限" value={capacity} onChange={(e) => setCapacity(Number(e.target.value))} required />
                        </div>
                        <button type="submit">
                            {loading ? "新規作成中・・・" : "新規作成"}
                        </button>
                    </form>
                </div>
                <div>{error && <p>{error}</p>}</div>
            </div>
        </>
    );
}