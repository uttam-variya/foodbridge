const { sanitizeObject } = require("../utils/sanitize");

/**
 * Middleware that recursively escapes HTML entities and cleans whitespace
 * in every string value of req.body.
 *
 * Place this BEFORE validation so the validator sees clean input,
 * and BEFORE any controller that stores user-provided text.
 *
 * Usage (global — protects all routes):
 *   app.use(sanitizeBody);
 *
 * Usage (per-route):
 *   router.post("/register", sanitizeBody, validate(rules), register);
 */
function sanitizeBody(req, _res, next) {
  if (req.body && typeof req.body === "object") {
    sanitizeObject(req.body);
  }
  next();
}

module.exports = sanitizeBody;
