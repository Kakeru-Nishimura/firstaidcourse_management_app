import { BrowserRouter, Route, Routes } from "react-router";
import CoursesPage from "./pages/CoursesPage";
import CoursePage from "./pages/coursePage";
import AuthPage from "./pages/AuthPage";
import { useEffect, useState } from "react";
import { meApi } from "./api/auth";

type User = {
  id: string;
  name: string;
  role: "ORGANIZER" | "ATTENDEE";
};

function App() {
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    const checkAuth = async () => {
      const result = await meApi();

      setUser(result.data);
    };

    checkAuth();
  }, []);

  return (
    <BrowserRouter>
      <p>{user ? `ログイン中：${user.name}` : "未ログイン"}</p>
      <Routes>
        <Route path="/" element={<CoursesPage />} />
        <Route path="/course/:id" element={<CoursePage />} />
        <Route path="/auth" element={<AuthPage />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
