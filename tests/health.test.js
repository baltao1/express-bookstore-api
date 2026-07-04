const request = require("supertest");
const { createApp } = require("../src/app");

const app = createApp();

describe("GET /health", () => {
  it("reports the service as ok", async () => {
    const res = await request(app).get("/health");
    expect(res.status).toBe(200);
    expect(res.body.status).toBe("ok");
    expect(typeof res.body.uptime).toBe("number");
  });
});

describe("unknown routes and bad payloads", () => {
  it("returns 404 for an unknown resource", async () => {
    const res = await request(app).get("/api/does-not-exist");
    expect(res.status).toBe(404);
  });

  it("returns 400 for a malformed JSON body", async () => {
    const res = await request(app)
      .post("/api/books")
      .set("Content-Type", "application/json")
      .send('{"title": "oops"'); // intentionally broken JSON
    expect(res.status).toBe(400);
    expect(res.body.error).toMatch(/malformed json/i);
  });
});
