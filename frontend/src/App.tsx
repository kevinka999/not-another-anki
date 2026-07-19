import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { AppShell, AdminShell } from "./components/organisms/AppShell";
import { HomePage } from "./pages/HomePage";
import { AdminHomePage } from "./pages/admin/AdminHomePage";
export function App() { return <BrowserRouter><Routes><Route element={<AppShell/>}><Route index element={<HomePage/>}/></Route><Route path="/admin" element={<AdminShell/>}><Route index element={<AdminHomePage/>}/></Route><Route path="*" element={<Navigate to="/" replace/>}/></Routes></BrowserRouter>; }
