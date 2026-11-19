import { BrowserRouter, Route, Routes } from "react-router";
import CoursesPage from "./pages/CoursesPage";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<CoursesPage />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;