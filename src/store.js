// In-memory data layer. Kept deliberately simple (no DB) so the suite is
// hermetic and CI stays fast — the focus of this project is the test design,
// not persistence infrastructure.

let books = [];
let nextId = 1;

function reset() {
  books = [];
  nextId = 1;
}

function list({ author } = {}) {
  if (author) {
    return books.filter(
      (b) => b.author.toLowerCase() === author.toLowerCase()
    );
  }
  return [...books];
}

function get(id) {
  return books.find((b) => b.id === id);
}

function create({ title, author, year, price }) {
  const book = { id: nextId++, title, author, year, price };
  books.push(book);
  return book;
}

function update(id, patch) {
  const book = get(id);
  if (!book) return undefined;
  Object.assign(book, patch);
  return book;
}

function remove(id) {
  const idx = books.findIndex((b) => b.id === id);
  if (idx === -1) return false;
  books.splice(idx, 1);
  return true;
}

module.exports = { reset, list, get, create, update, remove };
