// One-time setup after cloning: `npm run setup`
//   1. checks the Node.js version
//   2. creates .dev.vars from .dev.vars.example (with a random SESSION_SECRET)
//   3. creates the local database tables
// Safe to run again: it never overwrites an existing .dev.vars or local data.

import { spawnSync } from "node:child_process";
import { randomBytes } from "node:crypto";
import { existsSync, readFileSync, writeFileSync } from "node:fs";

const major = Number(process.versions.node.split(".")[0]);
if (major < 22) {
  console.error(`✗ Node.js 22 or newer is needed (you have ${process.versions.node}). Get it from https://nodejs.org`);
  process.exit(1);
}
console.log(`✓ Node.js ${process.versions.node}`);

if (!existsSync("node_modules")) {
  console.error("✗ Run `npm install` first.");
  process.exit(1);
}

if (existsSync(".dev.vars")) {
  console.log("✓ .dev.vars already exists (left as it is)");
} else {
  const text = readFileSync(".dev.vars.example", "utf8").replace(
    /^SESSION_SECRET=.*$/m,
    `SESSION_SECRET=${randomBytes(32).toString("hex")}`,
  );
  writeFileSync(".dev.vars", text);
  console.log("✓ Created .dev.vars (admin password: admin123, change it in .dev.vars if you like)");
}

console.log("… Creating the local database tables");
const r = spawnSync("npx", ["wrangler", "d1", "migrations", "apply", "xavi-db", "--local"], {
  stdio: "inherit",
  shell: process.platform === "win32",
});
if (r.status !== 0) {
  console.error("✗ Could not create the local database. See the error above.");
  process.exit(r.status ?? 1);
}

console.log(`
✓ Setup done.

  Start the site:      npm run dev
  Website:             http://localhost:5173
  Admin:               http://localhost:5173/admin  (password is in .dev.vars)
  Sample content:      npm run db:sample   (optional: example events, launches and a group link)
`);
