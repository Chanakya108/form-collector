// Admin shell: sidebar + the current admin page. Sends you to the login page if not signed in.

import { useEffect, useState } from "react";
import { NavLink, Outlet, useNavigate, useOutletContext } from "react-router";
import { api } from "../api";
import { Calendar, External, Logout, People, QrIcon } from "../components/Icons";
import { Mark, Wordmark } from "../components/Logo";

type Ctx = { setRegCount: (n: number) => void };
export const useAdmin = () => useOutletContext<Ctx>();

export default function AdminLayout() {
  const nav = useNavigate();
  const [ready, setReady] = useState(false);
  const [regCount, setRegCount] = useState<number | null>(null);

  useEffect(() => {
    document.title = "Admin — Xavi AI Tech";
    api.get<{ admin: boolean }>("/api/admin/me")
      .then((r) => (r.admin ? setReady(true) : nav("/admin/login", { replace: true })))
      .catch(() => nav("/admin/login", { replace: true }));
  }, [nav]);

  const logout = async () => {
    await api.post("/api/admin/logout").catch(() => {});
    nav("/admin/login", { replace: true });
  };

  if (!ready) return <div className="loading">Loading…</div>;

  const link = ({ isActive }: { isActive: boolean }) => `side-link${isActive ? " active" : ""}`;

  return (
    <div className="admin">
      <aside className="side">
        <div className="side-brand">
          <Mark size={36} />
          <Wordmark />
          <span className="tag-admin">ADMIN</span>
        </div>
        <nav className="side-nav" aria-label="Admin">
          <NavLink to="/admin" end className={link}>
            <People />Registrations{regCount !== null && <span className="count">{regCount}</span>}
          </NavLink>
          <NavLink to="/admin/content" className={link}><Calendar />Events &amp; launches</NavLink>
          <NavLink to="/admin/group" className={link}><QrIcon />Group link &amp; QR</NavLink>
        </nav>
        <div className="side-foot">
          <a className="side-link" href="/" target="_blank" rel="noopener"><External size={18} />View website</a>
          <button type="button" className="side-link" onClick={logout}><Logout size={18} />Log out</button>
        </div>
      </aside>
      <main className="main">
        <Outlet context={{ setRegCount } satisfies Ctx} />
      </main>
    </div>
  );
}
