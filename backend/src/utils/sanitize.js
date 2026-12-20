/**
 * XSS sanitization utilities.
 *
 * Escapes the five characters that have special meaning in HTML so they
 * are rendered as literal text instead of being interpreted as markup.
 *
 *   &  →  &amp;
 *   <  →  &lt;
 *   >  →  &gt;
 *   "  →  &quot;
 *   '  →  &#x27;
 *
 * This is the safest approach for data stored in a database and later
 * rendered in HTML, JSON responses, or notification messages.
 */

const ESCAPE_MAP = {
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&#x27;",
};

// Single regex covering all five characters (faster than str.replaceAll chains)
const ESCAPE_RE = /[&<>"']/g;

/**
 * Escape HTML-special characters in a string.
 * @param {*} value – if not a string, returned as-is
 * @returns {string}
 */
function escapeHtml(value) {
  if (typeof value !== "string") return value;
  return value.replace(ESCAPE_RE, (ch) => ESCAPE_MAP[ch]);
}

/**
 * Trim leading/trailing whitespace, collapse internal runs, and strip
 * zero-width / invisible Unicode characters that have no legitimate use
 * in names, titles, or descriptions.
 */
function cleanWhitespace(value) {
  if (typeof value !== "string") return value;
  return value
    .replace(/[\u200B-\u200F\u2028-\u202F\uFEFF]/g, "") // invisible chars
    .replace(/\s+/g, " ")                                 // collapse spaces
    .trim();
}

/**
 * Full sanitization pass: clean whitespace THEN escape HTML.
 * @param {*} value
 * @returns {*}
 */
function sanitizeString(value) {
  if (typeof value !== "string") return value;
  return escapeHtml(cleanWhitespace(value));
}

/**
 * Recursively sanitize all string values in a plain object or array.
 * Mutates the input (and nested objects) — pass a clone if you need
 * the original preserved.
 *
 * @param {Object|Array} obj
 * @returns {Object|Array}
 */
function sanitizeObject(obj) {
  if (Array.isArray(obj)) {
    return obj.map(sanitizeObject);
  }

  if (obj !== null && typeof obj === "object" && !(obj instanceof Date)) {
    for (const key of Object.keys(obj)) {
      obj[key] = sanitizeObject(obj[key]);
    }
    return obj;
  }

  return sanitizeString(obj);
}

module.exports = { escapeHtml, cleanWhitespace, sanitizeString, sanitizeObject };
