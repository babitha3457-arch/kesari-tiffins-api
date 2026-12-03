import { DatabaseSync } from "node:sqlite";

const dbFile = process.env.DB_FILE || "kesari.db";
export const db = new DatabaseSync(dbFile);

console.log("Database connected successfully");

db.exec(`
  CREATE TABLE IF NOT EXISTS dishes (
    id INTEGER PRIMARY KEY,
    name TEXT NOT NULL,
    price INTEGER NOT NULL,
    veg INTEGER NOT NULL,
    on_menu INTEGER NOT NULL DEFAULT 1
  )
`);

const count = db.prepare(
  "SELECT COUNT(*) AS total FROM dishes"
).get();

if (count.total === 0) {
  db.prepare(`
    INSERT INTO dishes (id, name, price, veg, on_menu)
    VALUES (?, ?, ?, ?, ?)
  `).run(1, "Poha", 40, 1, 1);

  db.prepare(`
    INSERT INTO dishes (id, name, price, veg, on_menu)
    VALUES (?, ?, ?, ?, ?)
  `).run(2, "Sabudana Khichdi", 60, 1, 1);

  db.prepare(`
    INSERT INTO dishes (id, name, price, veg, on_menu)
    VALUES (?, ?, ?, ?, ?)
  `).run(3, "Saoji Chicken Thali", 180, 0, 1);

  db.prepare(`
    INSERT INTO dishes (id, name, price, veg, on_menu)
    VALUES (?, ?, ?, ?, ?)
  `).run(4, "Staff Thali", 100, 1, 0);
}