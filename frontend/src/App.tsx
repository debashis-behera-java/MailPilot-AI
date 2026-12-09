import { Route, Routes } from "react-router-dom";
import { AppLayout } from "./components/layout/AppLayout";
import { HomePage } from "./pages/HomePage";
import { NotFoundPage } from "./pages/NotFoundPage";

/**
 * Route composition (M1 foundation): the shared layout wraps the home page
 * and a catch-all Not Found page. Feature routes (auth in M2, etc.) are
 * added here by their milestones. A Router ancestor is provided by
 * main.tsx (and by tests via MemoryRouter).
 */
export function AppRoutes() {
  return (
    <Routes>
      <Route element={<AppLayout />}>
        <Route index element={<HomePage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}
