import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router";
import { getRegistrations } from "../api/organizer";

type Registration =  {
    id: string,
    courseId: string,
    userId: string,
    status: string,
    attendanceStatus: string,
    confirmedAt: string,
    user: {
            name: string,
            email: string,
        },
};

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

    return (
        <>
            <div>
                <h1>申込者一覧</h1>
                <button onClick={returnHandler}>戻る</button>
            </div>
            <div>
                {registrations.map((registration: any) => (
                    <div key={registration.id}>
                        <p>{registration.user.name}</p>
                        <p>{registration.status}</p>
                        <p>{registration.attendanceStatus}</p>
                    </div>
                ))}
            </div>
        </>
    );
}