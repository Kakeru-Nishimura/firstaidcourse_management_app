import { Navigate, Route, Routes, useLocation, useNavigate} from "react-router";
import CoursesPage from "./pages/CoursesPage";
import AuthPage from "./pages/AuthPage";
import { useEffect, useState } from "react";
import { logoutApi, meApi } from "./api/auth";
import MyPage from "./pages/MyPage";
import OrganizerPage from "./pages/OrganizerPage";
import NewCoursePage from "./pages/NewCoursePage";
import RegistrationsPage from "./pages/RegistrationsPage";
import Header from "./component/Header";

type User = {
  id: string;
  name: string;
  role: "ORGANIZER" | "ATTENDEE";
};

function App() {
  const [user, setUser] = useState<User | null>(null)
  const [authLoading, setAuthLoading] = useState(false);
  // 現在のURLに関する情報を取得する。useEffectと組み合わせるとURLに変更があるたびにuseEffectが走るようにできる。location.pathname
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    const checkAuth = async () => {
    setAuthLoading(true);

    try {
        const result = await meApi();

        setUser(result.data);
      }catch(error) {
        setUser(null);
      }finally {
        setAuthLoading(false);
      }
    };

    checkAuth();
  }, [location.pathname]);

  const logoutHandler = async () => {
    if(!user) return;

    await logoutApi();
    setUser(null);
    navigate("/auth");
  };

  return (
    <>
      <Header user={user} onLogout={logoutHandler}/>
      <Routes>
        <Route path="/" element={<CoursesPage />} />
        <Route path="/auth" element={<AuthPage />} />
        <Route path="/home" element={<MyPage />} />
        <Route path="/organizer" element={ authLoading ? (<p>認証中・・・</p>) : user?.role === "ORGANIZER" ? ( <OrganizerPage /> ) : ( <Navigate to='/' replace />)} />
        <Route path="/organizer/new" element={ authLoading ? (<p>認証中・・・</p>) : user?.role === "ORGANIZER" ? ( <NewCoursePage /> ) : ( <Navigate to='/' replace />)} />
        <Route path="/course/:courseId/registrations" element={ authLoading ? (<p>認証中・・・</p>) : user?.role === "ORGANIZER" ? ( <RegistrationsPage /> ) : ( <Navigate to='/' replace />)} />
      </Routes>
    </>
  );
}

export default App;
