// Admin · Registrations — everyone who signed up. Search, filter by state/district/taluka,
// sort, group, delete, and export what you see to Excel (CSV).

import { Fragment, useEffect, useMemo, useState } from "react";
import type { Registration } from "../../shared/types";
import { api, ApiError } from "../api";
import { Download, Trash } from "../components/Icons";
import { useAdmin } from "./AdminLayout";

type Sort = "newest" | "oldest" | "name" | "district" | "taluka";
type Group = "none" | "district" | "taluka";

const uniq = (a: string[]) => Array.from(new Set(a)).sort((x, y) => x.localeCompare(y));
const fmtDate = (iso: string) => new Date(iso).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
const initials = (name: string) => name.split(/\s+/).map((w) => w[0]).join("").slice(0, 2).toUpperCase();
const prettyPhone = (p: string) => `+91 ${p.slice(0, 5)} ${p.slice(5)}`;

const CMP: Record<Sort, (a: Registration, b: Registration) => number> = {
  newest: (a, b) => b.createdAt.localeCompare(a.createdAt),
  oldest: (a, b) => a.createdAt.localeCompare(b.createdAt),
  name: (a, b) => a.name.localeCompare(b.name),
  district: (a, b) => a.district.localeCompare(b.district) || a.taluka.localeCompare(b.taluka) || a.name.localeCompare(b.name),
  taluka: (a, b) => a.taluka.localeCompare(b.taluka) || a.name.localeCompare(b.name),
};

function toCsv(rows: Registration[]) {
  const head = ["Name", "Mobile (+91)", "Email", "House / street / village", "Taluka", "District", "State", "Registered on", "Last updated"];
  const esc = (v: string) => {
    // Stop Excel from treating values like "=..." as formulas.
    const s = /^[=+\-@\t\r]/.test(v) ? `'${v}` : v;
    return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  const lines = rows.map((r) => [r.name, `${r.phone.slice(0, 5)} ${r.phone.slice(5)}`, r.email, r.street, r.taluka, r.district, r.state, fmtDate(r.createdAt), fmtDate(r.updatedAt)].map(esc).join(","));
  // BOM so Excel opens Kannada / other scripts correctly.
  return "﻿" + [head.join(","), ...lines].join("\r\n");
}

export default function Registrations() {
  const { setRegCount } = useAdmin();
  const [rows, setRows] = useState<Registration[] | null>(null);
  const [error, setError] = useState("");
  const [q, setQ] = useState("");
  const [fst, setFst] = useState("");
  const [fdi, setFdi] = useState("");
  const [fta, setFta] = useState("");
  const [sort, setSort] = useState<Sort>("newest");
  const [group, setGroup] = useState<Group>("none");
  const [confirm, setConfirm] = useState<number | null>(null);

  useEffect(() => {
    api.get<Registration[]>("/api/admin/registrations")
      .then((r) => { setRows(r); setRegCount(r.length); })
      .catch((e) => setError(e instanceof ApiError ? e.message : "Couldn't load registrations."));
  }, [setRegCount]);

  const all = rows ?? [];

  const view = useMemo(() => {
    const stateOpts = uniq(all.map((r) => r.state));
    const inState = all.filter((r) => !fst || r.state === fst);
    const districtOpts = uniq(inState.map((r) => r.district));
    const inDistrict = inState.filter((r) => !fdi || r.district === fdi);
    const talukaOpts = uniq(inDistrict.map((r) => r.taluka));
    const needle = q.trim().toLowerCase();
    const digits = needle.replace(/\D/g, "");
    const list = inDistrict
      .filter((r) => !fta || r.taluka === fta)
      .filter((r) => !needle || r.name.toLowerCase().includes(needle) || (digits.length > 0 && r.phone.includes(digits)) || r.email.toLowerCase().includes(needle))
      .sort(CMP[sort]);
    return { stateOpts, districtOpts, talukaOpts, list };
  }, [all, q, fst, fdi, fta, sort]);

  const stats = useMemo(() => {
    const weekAgo = new Date(Date.now() - 7 * 86400000).toISOString();
    const byDistrict = new Map<string, { n: number; state: string }>();
    for (const r of all) {
      const key = r.district;
      const cur = byDistrict.get(key) ?? { n: 0, state: r.state };
      cur.n++;
      byDistrict.set(key, cur);
    }
    const tiles = [...byDistrict.entries()].sort((a, b) => b[1].n - a[1].n || a[0].localeCompare(b[0]));
    return {
      week: all.filter((r) => r.createdAt >= weekAgo).length,
      photos: all.filter((r) => r.photo).length,
      tiles,
      max: Math.max(1, ...tiles.map((t) => t[1].n)),
    };
  }, [all]);

  const groups = useMemo(() => {
    if (group === "none") return [{ key: "", label: "", sub: "", rows: view.list }];
    const map = new Map<string, Registration[]>();
    for (const r of view.list) {
      const k = group === "district" ? `${r.district}|${r.state}` : `${r.taluka}|${r.district}`;
      if (!map.has(k)) map.set(k, []);
      map.get(k)!.push(r);
    }
    return [...map.entries()].sort((a, b) => a[0].localeCompare(b[0])).map(([k, rs]) => {
      const [label, parent] = k.split("|");
      return { key: k, label, sub: group === "district" ? parent : `${parent} district`, rows: rs };
    });
  }, [view.list, group]);

  const hasFilters = !!(q || fst || fdi || fta);
  const clear = () => { setQ(""); setFst(""); setFdi(""); setFta(""); };

  const pickTile = (district: string, state: string) => {
    if (fdi === district) { setFdi(""); setFta(""); }
    else { setFst(state); setFdi(district); setFta(""); }
  };

  const remove = async (id: number) => {
    try {
      await api.del(`/api/admin/registrations/${id}`);
      setRows((rs) => {
        const next = (rs ?? []).filter((r) => r.id !== id);
        setRegCount(next.length);
        return next;
      });
    } catch (e) {
      alert(e instanceof ApiError ? e.message : "Couldn't delete.");
    }
    setConfirm(null);
  };

  const exportCsv = () => {
    const blob = new Blob([toCsv(view.list)], { type: "text/csv;charset=utf-8" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    const where = [fta, fdi, fst].find(Boolean);
    a.download = `registrations${where ? "-" + where.toLowerCase().replace(/[^a-z0-9]+/g, "-") : ""}-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  };

  const sortBy = (k: Sort) => setSort(k === "newest" && sort === "newest" ? "oldest" : k);
  const arrow = (k: Sort) => (sort === k ? "↓" : k === "newest" && sort === "oldest" ? "↑" : "");

  if (error) return <p className="a-error">{error}</p>;
  if (!rows) return <div className="loading">Loading registrations…</div>;

  return (
    <>
      <div className="page-head">
        <div>
          <h1>Registrations</h1>
          <p>Everyone who signed up through the website form.</p>
        </div>
        <button type="button" className="a-btn" onClick={exportCsv} disabled={view.list.length === 0}>
          <Download size={18} />Export to Excel (CSV)
        </button>
      </div>

      <div className="stats">
        <div className="stat dark"><span>TOTAL SIGN-UPS</span><b>{all.length}</b></div>
        <div className="stat"><span>LAST 7 DAYS</span><b>{stats.week}</b></div>
        <div className="stat"><span>DISTRICTS</span><b>{stats.tiles.length}</b></div>
        <div className="stat"><span>ADDED A PHOTO</span><b>{stats.photos}</b></div>
      </div>

      {stats.tiles.length > 0 && (
        <section className="a-card tiles-card" aria-label="Sign-ups by district">
          <div className="tiles-head">
            <h2>By district</h2>
            <span>Tap a district to see only its people</span>
          </div>
          <div className="tiles">
            {stats.tiles.map(([d, { n, state }]) => (
              <button key={d} type="button" className="tile" aria-pressed={fdi === d} onClick={() => pickTile(d, state)} title={`${d}, ${state}`}>
                <span><span className="nm">{d}</span><span className="ct">{n}</span></span>
                <span className="bar" aria-hidden="true"><i style={{ width: `${Math.round((n / stats.max) * 100)}%` }} /></span>
              </button>
            ))}
          </div>
        </section>
      )}

      <section className="a-card table-card" aria-label="People who registered">
        <div className="filters">
          <div className="f-search">
            <label htmlFor="r-q">Search</label>
            <input id="r-q" type="search" placeholder="Name, phone or email" value={q} onChange={(e) => setQ(e.target.value)} />
          </div>
          <div className="f-sel">
            <label htmlFor="r-st">State</label>
            <select id="r-st" value={fst} onChange={(e) => { setFst(e.target.value); setFdi(""); setFta(""); }}>
              <option value="">All states</option>
              {view.stateOpts.map((o) => <option key={o}>{o}</option>)}
            </select>
          </div>
          <div className="f-sel">
            <label htmlFor="r-di">District</label>
            <select id="r-di" value={fdi} onChange={(e) => { setFdi(e.target.value); setFta(""); }}>
              <option value="">All districts</option>
              {view.districtOpts.map((o) => <option key={o}>{o}</option>)}
            </select>
          </div>
          <div className="f-sel">
            <label htmlFor="r-ta">Taluka</label>
            <select id="r-ta" value={fta} onChange={(e) => setFta(e.target.value)}>
              <option value="">All talukas</option>
              {view.talukaOpts.map((o) => <option key={o}>{o}</option>)}
            </select>
          </div>
          <div className="f-sel">
            <label htmlFor="r-sort">Sort by</label>
            <select id="r-sort" value={sort} onChange={(e) => setSort(e.target.value as Sort)}>
              <option value="newest">Newest first</option>
              <option value="oldest">Oldest first</option>
              <option value="name">Name A–Z</option>
              <option value="district">District A–Z</option>
              <option value="taluka">Taluka A–Z</option>
            </select>
          </div>
          <div>
            <span className="lbl" id="r-group">Group by</span>
            <div className="seg" role="group" aria-labelledby="r-group">
              {(["none", "district", "taluka"] as Group[]).map((g) => (
                <button key={g} type="button" aria-pressed={group === g} onClick={() => setGroup(g)}>
                  {g === "none" ? "None" : g === "district" ? "District" : "Taluka"}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="showing">
          <p>Showing <strong>{view.list.length}</strong> of {all.length}</p>
          {hasFilters && <button type="button" className="clear-btn" onClick={clear}>Clear filters</button>}
        </div>

        <div className="t-scroll">
          <div role="table" aria-label="Registrations">
            <div role="row" className="t-grid t-head">
              <span role="columnheader"><button type="button" onClick={() => sortBy("name")}>NAME {arrow("name")}</button></span>
              <span role="columnheader">PHONE</span>
              <span role="columnheader">HOUSE / STREET</span>
              <span role="columnheader"><button type="button" onClick={() => sortBy("taluka")}>TALUKA {arrow("taluka")}</button></span>
              <span role="columnheader"><button type="button" onClick={() => sortBy("district")}>DISTRICT {arrow("district")}</button></span>
              <span role="columnheader">STATE</span>
              <span role="columnheader"><button type="button" onClick={() => sortBy("newest")}>JOINED {arrow("newest")}</button></span>
              <span role="columnheader"><span className="sr-only">Actions</span></span>
            </div>

            {groups.map((g) => (
              <div role="rowgroup" key={g.key}>
                {g.label && (
                  <div role="row" className="t-group">
                    <b role="rowheader">{g.label}</b><i>{g.rows.length}</i><span>{g.sub}</span>
                  </div>
                )}
                {g.rows.map((r) => (
                  <Fragment key={r.id}>
                    <div role="row" className="t-grid t-row">
                      <span role="cell" className="t-person">
                        {r.photo ? (
                          <a className="avatar-link" href={r.photo} target="_blank" rel="noopener" title="Open photo">
                            <img className="avatar" src={r.photo} alt={`Photo of ${r.name}`} loading="lazy" />
                          </a>
                        ) : (
                          <span className="avatar" aria-hidden="true">{initials(r.name)}</span>
                        )}
                        <span style={{ minWidth: 0 }}>
                          <b>{r.name}</b>
                          <small>{r.email || "No email given"}</small>
                        </span>
                      </span>
                      <span role="cell" style={{ fontVariantNumeric: "tabular-nums", color: "#2A2D33", whiteSpace: "nowrap" }}>
                        <a href={`tel:+91${r.phone}`} style={{ color: "inherit", textDecoration: "none" }}>{prettyPhone(r.phone)}</a>
                      </span>
                      <span role="cell" style={{ color: "#2A2D33" }}>{r.street}</span>
                      <span role="cell"><span className="pill-taluka">{r.taluka}</span></span>
                      <span role="cell" style={{ fontWeight: 500 }}>{r.district}</span>
                      <span role="cell" style={{ color: "#4E5159" }}>{r.state}</span>
                      <span role="cell" style={{ color: "#4E5159" }} title={r.updatedAt !== r.createdAt ? `Updated ${fmtDate(r.updatedAt)}` : undefined}>{fmtDate(r.createdAt)}</span>
                      <span role="cell" style={{ display: "flex", justifyContent: "flex-end" }}>
                        {confirm !== r.id && (
                          <button type="button" className="icon-btn" aria-label={`Delete ${r.name}`} onClick={() => setConfirm(r.id)}>
                            <Trash size={18} color="#4E5159" />
                          </button>
                        )}
                      </span>
                      {confirm === r.id && (
                        <span role="cell" className="t-confirm">
                          <span>Delete {r.name}? This can't be undone.</span>
                          <button type="button" className="a-btn sm" onClick={() => setConfirm(null)}>Keep</button>
                          <button type="button" className="a-btn danger" onClick={() => remove(r.id)}>Delete</button>
                        </span>
                      )}
                    </div>
                  </Fragment>
                ))}
              </div>
            ))}

            {view.list.length === 0 && (
              <div className="t-empty">
                {all.length === 0 ? (
                  <>
                    <b>No registrations yet</b>
                    <span>When people fill the form on the website, they show up here.</span>
                  </>
                ) : (
                  <>
                    <b>No one from here yet</b>
                    <span>Try another district or taluka, or clear the filters.</span>
                    <button type="button" className="a-btn sm" onClick={clear}>Clear filters</button>
                  </>
                )}
              </div>
            )}
          </div>
        </div>
      </section>
    </>
  );
}
