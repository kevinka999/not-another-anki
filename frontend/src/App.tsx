import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";

import { AppShell, AdminShell } from "./components/organisms/AppShell";
import { CollectionsPage } from "./pages/CollectionsPage";
import { CollectionPage } from "./pages/CollectionPage";
import { StudyPage } from "./pages/study/StudyPage";
import { AdminHomePage } from "./pages/admin/AdminHomePage";
import { AdminContentPage } from "./pages/admin/AdminContentPage";
import { AdminExercisesPage } from "./pages/admin/AdminExercisesPage";

export function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<AppShell />}>
          <Route
            index
            element={<CollectionsPage />}
          />
          <Route
            path="collections/:collectionId"
            element={<CollectionPage />}
          />
          <Route
            path="study/:sessionId"
            element={<StudyPage />}
          />
        </Route>
        <Route
          path="/admin"
          element={<AdminShell />}
        >
          <Route
            index
            element={<AdminHomePage />}
          />
          <Route
            path="content"
            element={<AdminContentPage />}
          />
          <Route
            path="exercises"
            element={<AdminExercisesPage />}
          />
        </Route>
        <Route
          path="*"
          element={
            <Navigate
              to="/"
              replace
            />
          }
        />
      </Routes>
    </BrowserRouter>
  );
}
