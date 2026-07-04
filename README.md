# Express Bookstore API — Integration Test Suite

[![CI](https://github.com/baltao1/express-bookstore-api/actions/workflows/ci.yml/badge.svg)](https://github.com/baltao1/express-bookstore-api/actions/workflows/ci.yml)
![Node](https://img.shields.io/badge/node-18%20%7C%2020%20%7C%2022-brightgreen)
![Coverage](https://img.shields.io/badge/coverage-96%25-brightgreen)
![License](https://img.shields.io/badge/license-MIT-blue)

A lean REST API built with **Express**, verified end-to-end with **Jest + Supertest**.
The point of this repo is not the CRUD — it is the **test design**: happy-path,
negative, and boundary-value cases run against a real HTTP layer, gated by a
coverage threshold in CI across three Node versions.

## Results at a glance

| Metric | Value |
|--------|-------|
| Integration tests | **23**, all green |
| Statement coverage | **96.6%** |
| Function coverage | **100%** |
| CI matrix | Node **18 · 20 · 22** on every push/PR |
| Coverage gate | build fails below 90% lines / 85% branches |

## What the suite demonstrates

- **Integration over mocks** — every test drives the app through real HTTP
  requests (Supertest), so routing, JSON parsing, status codes, and headers are
  all exercised the way a client would hit them.
- **Negative testing** — missing fields, blank strings, wrong types, and
  malformed JSON bodies are each asserted to fail with the correct `4xx`.
- **Boundary-value analysis** — the `year` rule (valid `1450 … current year`) is
  tested at `1449 / 1450 / currentYear / currentYear+1`.
- **Test independence** — the in-memory store is reset before every test, so
  cases pass in any order and can run in parallel safely.
- **Data-driven cases** — `it.each` tables keep the negative and boundary
  matrices compact and readable.

## API

| Method | Route | Purpose | Success | Failure |
|--------|-------|---------|---------|---------|
| GET | `/health` | liveness probe | 200 | — |
| GET | `/api/books` | list (optional `?author=`) | 200 | — |
| GET | `/api/books/:id` | read one | 200 | 404 |
| POST | `/api/books` | create | 201 + `Location` | 422 / 400 |
| PATCH | `/api/books/:id` | partial update | 200 | 404 / 422 |
| DELETE | `/api/books/:id` | delete | 204 | 404 |

## Run it

```bash
npm install
npm start                 # http://localhost:3000
npm test                  # run the suite
npm run test:coverage     # suite + coverage report + threshold gate
```

## Layout

```
src/
  app.js          Express app (routes + error handling), exported for testing
  server.js       thin entrypoint that boots the app
  store.js        in-memory data layer
  validation.js   request validation rules
tests/
  books.test.js   CRUD, filtering, negative + boundary cases
  health.test.js  liveness, unknown routes, malformed-body handling
.github/workflows/ci.yml   Jest + coverage on Node 18/20/22
```

## License

MIT
