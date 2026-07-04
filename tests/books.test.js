const request = require("supertest");
const { createApp } = require("../src/app");
const store = require("../src/store");

const app = createApp();

const validBook = {
  title: "The Pragmatic Programmer",
  author: "Andrew Hunt",
  year: 1999,
  price: 39.99,
};

// A clean store before every test keeps cases independent and order-agnostic.
beforeEach(() => store.reset());

describe("POST /api/books", () => {
  it("creates a book and returns 201 with a Location header", async () => {
    const res = await request(app).post("/api/books").send(validBook);
    expect(res.status).toBe(201);
    expect(res.body).toMatchObject(validBook);
    expect(res.body.id).toBe(1);
    expect(res.headers.location).toBe("/api/books/1");
  });

  it.each([
    ["missing title", { ...validBook, title: undefined }],
    ["blank title", { ...validBook, title: "   " }],
    ["missing author", { ...validBook, author: undefined }],
    ["non-integer year", { ...validBook, year: 1999.5 }],
    ["negative price", { ...validBook, price: -5 }],
    ["price as string", { ...validBook, price: "cheap" }],
  ])("rejects %s with 422", async (_label, payload) => {
    const res = await request(app).post("/api/books").send(payload);
    expect(res.status).toBe(422);
    expect(Array.isArray(res.body.errors)).toBe(true);
    expect(res.body.errors.length).toBeGreaterThan(0);
  });

  // Boundary analysis on the `year` rule (valid range 1450..current year).
  it.each([
    ["lower bound 1450", 1450, 201],
    ["just below lower bound", 1449, 422],
    ["upper bound current year", new Date().getFullYear(), 201],
    ["future year", new Date().getFullYear() + 1, 422],
  ])("year %s -> %i", async (_label, year, expected) => {
    const res = await request(app).post("/api/books").send({ ...validBook, year });
    expect(res.status).toBe(expected);
  });
});

describe("GET /api/books", () => {
  it("returns an empty list initially", async () => {
    const res = await request(app).get("/api/books");
    expect(res.status).toBe(200);
    expect(res.body).toEqual([]);
  });

  it("filters by author (case-insensitive)", async () => {
    await request(app).post("/api/books").send(validBook);
    await request(app)
      .post("/api/books")
      .send({ ...validBook, title: "Clean Code", author: "Robert Martin" });

    const res = await request(app).get("/api/books?author=andrew hunt");
    expect(res.status).toBe(200);
    expect(res.body).toHaveLength(1);
    expect(res.body[0].author).toBe("Andrew Hunt");
  });
});

describe("GET /api/books/:id", () => {
  it("returns a single book", async () => {
    const created = (await request(app).post("/api/books").send(validBook)).body;
    const res = await request(app).get(`/api/books/${created.id}`);
    expect(res.status).toBe(200);
    expect(res.body.id).toBe(created.id);
  });

  it("returns 404 for an unknown id", async () => {
    const res = await request(app).get("/api/books/9999");
    expect(res.status).toBe(404);
  });
});

describe("PATCH /api/books/:id", () => {
  it("updates a subset of fields", async () => {
    const created = (await request(app).post("/api/books").send(validBook)).body;
    const res = await request(app)
      .patch(`/api/books/${created.id}`)
      .send({ price: 12.5 });
    expect(res.status).toBe(200);
    expect(res.body.price).toBe(12.5);
    expect(res.body.title).toBe(validBook.title); // untouched
  });

  it("validates patched fields and returns 422 on bad data", async () => {
    const created = (await request(app).post("/api/books").send(validBook)).body;
    const res = await request(app)
      .patch(`/api/books/${created.id}`)
      .send({ price: -1 });
    expect(res.status).toBe(422);
  });

  it("returns 404 when patching an unknown id", async () => {
    const res = await request(app).patch("/api/books/9999").send({ price: 1 });
    expect(res.status).toBe(404);
  });
});

describe("DELETE /api/books/:id", () => {
  it("deletes a book and then 404s on re-fetch", async () => {
    const created = (await request(app).post("/api/books").send(validBook)).body;
    const del = await request(app).delete(`/api/books/${created.id}`);
    expect(del.status).toBe(204);

    const refetch = await request(app).get(`/api/books/${created.id}`);
    expect(refetch.status).toBe(404);
  });

  it("returns 404 when deleting an unknown id", async () => {
    const res = await request(app).delete("/api/books/9999");
    expect(res.status).toBe(404);
  });
});
