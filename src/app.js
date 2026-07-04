const express = require("express");
const store = require("./store");
const { validateBook } = require("./validation");

function createApp() {
  const app = express();
  app.use(express.json());

  // Liveness probe — used by the CI smoke check and load tests.
  app.get("/health", (_req, res) => {
    res.json({ status: "ok", uptime: process.uptime() });
  });

  // List, optionally filtered by ?author=
  app.get("/api/books", (req, res) => {
    res.json(store.list({ author: req.query.author }));
  });

  // Read one
  app.get("/api/books/:id", (req, res) => {
    const book = store.get(Number(req.params.id));
    if (!book) return res.status(404).json({ error: "book not found" });
    res.json(book);
  });

  // Create
  app.post("/api/books", (req, res) => {
    const errors = validateBook(req.body || {});
    if (errors.length) return res.status(422).json({ errors });
    const book = store.create(req.body);
    res.status(201).location(`/api/books/${book.id}`).json(book);
  });

  // Partial update
  app.patch("/api/books/:id", (req, res) => {
    const id = Number(req.params.id);
    if (!store.get(id)) return res.status(404).json({ error: "book not found" });
    const errors = validateBook(req.body || {}, { partial: true });
    if (errors.length) return res.status(422).json({ errors });
    res.json(store.update(id, req.body));
  });

  // Delete
  app.delete("/api/books/:id", (req, res) => {
    const ok = store.remove(Number(req.params.id));
    if (!ok) return res.status(404).json({ error: "book not found" });
    res.status(204).send();
  });

  // JSON parse errors surface as 400 rather than a 500 stack trace.
  app.use((err, _req, res, _next) => {
    if (err.type === "entity.parse.failed") {
      return res.status(400).json({ error: "malformed JSON body" });
    }
    res.status(500).json({ error: "internal server error" });
  });

  return app;
}

module.exports = { createApp };
