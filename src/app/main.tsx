import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter, Navigate, Route, Routes } from "react-router";
import "./styles.css";
import { LangProvider } from "./i18n";
import Landing from "./Landing";
import AdminLayout from "./admin/AdminLayout";
import Login from "./admin/Login";
import Registrations from "./admin/Registrations";
import Content from "./admin/Content";
import Group from "./admin/Group";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<LangProvider><Landing /></LangProvider>} />
        <Route path="/admin/login" element={<Login />} />
        <Route path="/admin" element={<AdminLayout />}>
          <Route index element={<Registrations />} />
          <Route path="content" element={<Content />} />
          <Route path="group" element={<Group />} />
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  </StrictMode>,
);
