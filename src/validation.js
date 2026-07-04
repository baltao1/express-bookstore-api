// Request validation. Returns an array of human-readable error strings;
// an empty array means the payload is valid. Centralising this makes the
// negative/boundary test cases in the suite map 1:1 to real rules.

const CURRENT_YEAR = new Date().getFullYear();

function validateBook(body, { partial = false } = {}) {
  const errors = [];
  const has = (k) => body[k] !== undefined && body[k] !== null;

  if (!partial || has("title")) {
    if (typeof body.title !== "string" || body.title.trim().length === 0) {
      errors.push("title is required and must be a non-empty string");
    } else if (body.title.length > 200) {
      errors.push("title must be 200 characters or fewer");
    }
  }

  if (!partial || has("author")) {
    if (typeof body.author !== "string" || body.author.trim().length === 0) {
      errors.push("author is required and must be a non-empty string");
    }
  }

  if (!partial || has("year")) {
    if (!Number.isInteger(body.year)) {
      errors.push("year is required and must be an integer");
    } else if (body.year < 1450 || body.year > CURRENT_YEAR) {
      errors.push(`year must be between 1450 and ${CURRENT_YEAR}`);
    }
  }

  if (!partial || has("price")) {
    if (typeof body.price !== "number" || Number.isNaN(body.price)) {
      errors.push("price is required and must be a number");
    } else if (body.price < 0) {
      errors.push("price must not be negative");
    }
  }

  return errors;
}

module.exports = { validateBook };
