
import test, { before, after } from "node:test";
import assert from "node:assert/strict";
import app from "../app.js";

let server;
let baseUrl;

before(async () => {
  server = await new Promise(resolve => {
    const runningServer = app.listen(0, () => {
      resolve(runningServer);
    });
  });

  const address = server.address();
  baseUrl = `http://localhost:${address.port}`;
});

after(async () => {
  await new Promise((resolve, reject) => {
    server.close(error => {
      if (error) reject(error);
      else resolve();
    });
  });
});

test("GET /health returns status ok", async () => {
  const response = await fetch(`${baseUrl}/health`);

  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), { status: "ok" });
});

test("GET / returns API welcome message", async () => {
  const response = await fetch(`${baseUrl}/`);

  assert.equal(response.status, 200);
  assert.equal(await response.text(), "Kesari Tiffins API is running");
});

test("GET /dishes returns customer menu", async () => {
  const response = await fetch(`${baseUrl}/dishes`);
  const dishes = await response.json();

  assert.equal(response.status, 200);
  assert.ok(dishes.length > 0);
  assert.equal(
    dishes.some(dish => dish.name === "Staff Thali"),
    false
  );
});

test("GET /dishes/1 returns Poha", async () => {
  const response = await fetch(`${baseUrl}/dishes/1`);
  const dish = await response.json();

  assert.equal(response.status, 200);
  assert.equal(dish.name, "Poha");
  assert.equal(dish.price, 40);
});

test("GET /dishes/4 hides Staff Thali", async () => {
  const response = await fetch(`${baseUrl}/dishes/4`);

  assert.equal(response.status, 404);
});

test("GET /dishes/abc rejects invalid ID", async () => {
  const response = await fetch(`${baseUrl}/dishes/abc`);

  assert.equal(response.status, 400);
});

test("POST /dishes rejects invalid dish data", async () => {
  const response = await fetch(`${baseUrl}/dishes`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      name: "X",
      price: "fifty",
      veg: true
    })
  });

  test("PUT /dishes/1 updates Poha", async () => {
  const response = await fetch(`${baseUrl}/dishes/1`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      name: "Poha",
      price: 45,
      veg: true
    })
  });

  const dish = await response.json();

  assert.equal(response.status, 200);
  assert.equal(dish.price, 45);
});

test("DELETE /dishes/2 removes Sabudana Khichdi from menu", async () => {
  const response = await fetch(`${baseUrl}/dishes/2`, {
    method: "DELETE"
  });

  assert.equal(response.status, 204);

  const checkResponse = await fetch(`${baseUrl}/dishes/2`);

  assert.equal(checkResponse.status, 404);
});

  assert.equal(response.status, 400);

  const result = await response.json();
  assert.ok(result.errors.length > 0);
});
