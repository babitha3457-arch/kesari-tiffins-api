
import express from "express";
import { validateDish } from "./validate.js";
import { db } from "./db.js";

const app = express();

app.use(express.json());

app.get("/", (req, res) => {
  res.send("Kesari Tiffins API is running");
});

app.get("/health", (req, res) => {
  res.json({ status: "ok" });
});

app.get("/dishes", (req, res) => {
  const dishes = db.prepare(
    "SELECT id, name, price, veg FROM dishes WHERE on_menu = 1"
  ).all();

  res.json(dishes.map(dish => ({
    ...dish,
    veg: Boolean(dish.veg)
  })));
});

app.get("/dishes/:id", (req, res) => {
  const id = Number(req.params.id);

  if (!Number.isInteger(id) || id < 1) {
    return res.status(400).json({
      error: "The id must be a whole number"
    });
  }

  const dish = db.prepare(
    "SELECT id, name, price, veg FROM dishes WHERE id = ? AND on_menu = 1"
  ).get(id);

  if (!dish) {
    return res.status(404).json({
      error: `No dish with id ${id}`
    });
  }

  res.json({
    ...dish,
    veg: Boolean(dish.veg)
  });
});

app.post("/dishes", (req, res) => {
  const problems = validateDish(req.body);

  if (problems.length > 0) {
    return res.status(400).json({ errors: problems });
  }

  const result = db.prepare(`
    INSERT INTO dishes (name, price, veg, on_menu)
    VALUES (?, ?, ?, 1)
  `).run(
    req.body.name.trim(),
    req.body.price,
    req.body.veg ? 1 : 0
  );

  const dish = {
    id: Number(result.lastInsertRowid),
    name: req.body.name.trim(),
    price: req.body.price,
    veg: req.body.veg
  };

  res.status(201).location(`/dishes/${dish.id}`).json(dish);
});

// PUT: Update an existing dish
app.put("/dishes/:id", (req, res) => {
  const id = Number(req.params.id);

  if (!Number.isInteger(id) || id < 1) {
    return res.status(400).json({
      error: "The id must be a whole number"
    });
  }

  const problems = validateDish(req.body);

  if (problems.length > 0) {
    return res.status(400).json({ errors: problems });
  }

  const existingDish = db.prepare(
    "SELECT id FROM dishes WHERE id = ? AND on_menu = 1"
  ).get(id);

  if (!existingDish) {
    return res.status(404).json({
      error: `No dish with id ${id}`
    });
  }

  db.prepare(`
    UPDATE dishes
    SET name = ?, price = ?, veg = ?
    WHERE id = ?
  `).run(
    req.body.name.trim(),
    req.body.price,
    req.body.veg ? 1 : 0,
    id
  );

  res.json({
    id,
    name: req.body.name.trim(),
    price: req.body.price,
    veg: req.body.veg
  });
});

// DELETE: Remove a dish from the customer menu
app.delete("/dishes/:id", (req, res) => {
  const id = Number(req.params.id);

  if (!Number.isInteger(id) || id < 1) {
    return res.status(400).json({
      error: "The id must be a whole number"
    });
  }

  const result = db.prepare(`
    UPDATE dishes
    SET on_menu = 0
    WHERE id = ? AND on_menu = 1
  `).run(id);

  if (result.changes === 0) {
    return res.status(404).json({
      error: `No dish with id ${id}`
    });
  }

  res.status(204).end();
});

export default app;
