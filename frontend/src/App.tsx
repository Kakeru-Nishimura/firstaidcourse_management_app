import { BrowserRouter, Route, Routes } from "react-router";
import CoursesPage from "./pages/CoursesPage";
import CoursePage from "./pages/coursePage";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<CoursesPage />} />
        <Route path="/course/:id" element={<CoursePage />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;