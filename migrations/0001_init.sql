-- People who registered on the website. One row per mobile number.
CREATE TABLE registrations (
  id         INTEGER PRIMARY KEY AUTOINCREMENT,
  name       TEXT NOT NULL,
  phone      TEXT NOT NULL UNIQUE,          -- 10 digits, no +91
  email      TEXT NOT NULL DEFAULT '',
  street     TEXT NOT NULL,
  state      TEXT NOT NULL,
  district   TEXT NOT NULL,
  taluka     TEXT NOT NULL,
  photo_key  TEXT,                          -- R2 key, admin-only
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);
CREATE INDEX idx_reg_district ON registrations (state, district, taluka);
CREATE INDEX idx_reg_created ON registrations (created_at);

-- Upcoming events shown on the homepage.
CREATE TABLE events (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  title       TEXT NOT NULL,
  date        TEXT NOT NULL,                -- YYYY-MM-DD
  time        TEXT NOT NULL DEFAULT '',
  place       TEXT NOT NULL DEFAULT '',
  type        TEXT NOT NULL DEFAULT 'Workshop',
  description TEXT NOT NULL DEFAULT '',
  image_key   TEXT,
  featured    INTEGER NOT NULL DEFAULT 0,
  created_at  TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

-- Books, magazines and articles being launched.
CREATE TABLE launches (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  title       TEXT NOT NULL,
  kind        TEXT NOT NULL DEFAULT 'Book', -- Book | Magazine | Article
  date        TEXT NOT NULL DEFAULT '',
  author      TEXT NOT NULL DEFAULT '',
  link        TEXT NOT NULL DEFAULT '',
  description TEXT NOT NULL DEFAULT '',
  image_key   TEXT,
  spotlight   INTEGER NOT NULL DEFAULT 0,
  created_at  TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

-- Site settings. key 'group' holds the WhatsApp/Telegram link + QR settings as JSON.
CREATE TABLE settings (
  key   TEXT PRIMARY KEY,
  value TEXT NOT NULL
);
