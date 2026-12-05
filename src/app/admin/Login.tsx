import { useEffect, useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router";
import { api, ApiError } from "../api";
import { Mark, Wordmark } from "../components/Logo";

export default function Login() {
  const nav = useNavigate();
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    document.title = "Admin login — Xavi AI Tech";
    api.get<{ admin: boolean }>("/api/admin/me").then((r) => r.admin && nav("/admin", { replace: true })).catch(() => {});
  }, [nav]);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      await api.post("/api/admin/login", { password });
      nav("/admin", { replace: true });
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Couldn't log in.");
      setBusy(false);
    }
  };

  return (
    <div className="login-page">
      <form className="login-card" onSubmit={submit}>
        <div className="logo"><Mark size={36} /><Wordmark /></div>
        <div>
          <h1>Admin login</h1>
          <p className="a-hint">Only the Xavi AI Tech team can see this.</p>
        </div>
        <div>
          <label className="a-label" htmlFor="pw">Password</label>
          <input id="pw" className="a-input" type="password" autoComplete="current-password" autoFocus value={password} onChange={(e) => setPassword(e.target.value)} />
        </div>
        {error && <p className="a-error" role="alert">{error}</p>}
        <button className="a-btn dark" type="submit" disabled={busy || !password} style={{ justifyContent: "center", height: 50 }}>
          {busy ? "Checking…" : "Log in"}
        </button>
        <Link to="/" style={{ fontSize: 14, fontWeight: 600 }}>← Back to the website</Link>
      </form>
    </div>
  );
}
