import { Route, Routes, useLocation, useNavigate} from "react-router";
import CoursesPage from "./pages/CoursesPage";
import CoursePage from "./pages/CoursePage";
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
  // 現在のURLに関する情報を取得する。useEffectと組み合わせるとURLに変更があるたびにuseEffectが走るようにできる。location.pathname
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    const checkAuth = async () => {
      const result = await meApi();

      setUser(result.data);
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
        <Route path="/course/:courseId" element={<CoursePage />} />
        <Route path="/auth" element={<AuthPage />} />
        <Route path="/home" element={<MyPage />} />
        <Route path="/organizer" element={<OrganizerPage />} />
        <Route path="/organizer/new" element={<NewCoursePage />} />
        <Route path="/course/:courseId/registrations" element={<RegistrationsPage />} />
      </Routes>
    </>
  );
}

export default App;
