// Builds the State → District → Taluka/Tehsil lists used by the registration form.
//
// Source: Government of India, Local Government Directory (LGD), via the daily
// mirror at https://ramseraph.github.io/opendata/lgd/ (Government Open Data License – India).
//
// Output:
//   public/geo/index.json         [{ name, slug }]  — all states / UTs
//   public/geo/<slug>.json        { "<District>": ["<Taluka>", ...], ... }
//
// Run again any time to refresh:  npm run geo

import { writeFile, mkdir, rm } from "node:fs/promises";
import { parquetReadObjects } from "hyparquet";
import { compressors } from "hyparquet-compressors";

const BASE = "https://ramseraph.github.io/opendata/lgd/data/";
const OUT = new URL("../public/geo/", import.meta.url);

const meta = await (await fetch(BASE + "metadata.json")).json();
const fileUrl = (name) => {
  const entry = Object.values(meta.datasets).find((d) => d?.manifest?.url?.includes(`/${name}.`));
  if (!entry) throw new Error(`Dataset "${name}" not found in LGD metadata`);
  return entry.daily.file.url;
};

async function read(name) {
  const res = await fetch(fileUrl(name));
  if (!res.ok) throw new Error(`Download failed for ${name}: ${res.status}`);
  const file = await res.arrayBuffer(); // files are small (< 100 KB), so read them whole
  return parquetReadObjects({ file, compressors });
}

const [states, districts, subdistricts] = await Promise.all([
  read("states"),
  read("districts"),
  read("subdistricts"),
]);

const clean = (s) => String(s ?? "").replace(/\s+/g, " ").trim();
const slugify = (s) => s.toLowerCase().replace(/&/g, "and").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const byName = (a, b) => a.localeCompare(b, "en");

// state_code -> { name, districts: Map(district_code -> { name, talukas:Set }) }
const tree = new Map();
for (const s of states) {
  tree.set(String(s.state_code), { name: clean(s.state_name), districts: new Map() });
}
for (const d of districts) {
  const st = tree.get(String(d.state_code));
  if (!st) continue;
  st.districts.set(String(d.district_code), { name: clean(d.district_name), talukas: new Set() });
}
for (const t of subdistricts) {
  const st = tree.get(String(t.state_code));
  const di = st?.districts.get(String(t.district_code));
  if (!di) continue;
  const name = clean(t.subdistrict_name);
  if (name) di.talukas.add(name);
}

await rm(OUT, { recursive: true, force: true });
await mkdir(OUT, { recursive: true });

const index = [];
let nD = 0, nT = 0;
for (const st of [...tree.values()].sort((a, b) => byName(a.name, b.name))) {
  const slug = slugify(st.name);
  const out = {};
  for (const di of [...st.districts.values()].sort((a, b) => byName(a.name, b.name))) {
    // A district with no listed talukas still gets one choice: the district itself.
    const talukas = [...di.talukas].sort(byName);
    out[di.name] = talukas.length ? talukas : [di.name];
    nD++; nT += out[di.name].length;
  }
  index.push({ name: st.name, slug });
  await writeFile(new URL(`${slug}.json`, OUT), JSON.stringify(out));
}
await writeFile(new URL("index.json", OUT), JSON.stringify(index));

console.log(`Wrote ${index.length} states, ${nD} districts, ${nT} talukas/tehsils to public/geo/`);
