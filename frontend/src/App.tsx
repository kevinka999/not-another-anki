import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { AppShell, AdminShell } from "./components/organisms/AppShell";
import { CollectionsPage } from "./pages/CollectionsPage";
import { CollectionPage } from "./pages/CollectionPage";
import { StudyPlaceholderPage } from "./pages/StudyPlaceholderPage";
import { AdminHomePage } from "./pages/admin/AdminHomePage";
export function App() { return <BrowserRouter><Routes><Route element={<AppShell/>}><Route index element={<CollectionsPage/>}/><Route path="collections/:collectionId" element={<CollectionPage/>}/><Route path="study/:sessionId" element={<StudyPlaceholderPage/>}/></Route><Route path="/admin" element={<AdminShell/>}><Route index element={<AdminHomePage/>}/></Route><Route path="*" element={<Navigate to="/" replace/>}/></Routes></BrowserRouter>; }
