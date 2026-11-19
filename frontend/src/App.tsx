import { BrowserRouter, Route, Routes } from "react-router";
import CoursePage from "./pages/CoursesPage";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<CoursePage />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;