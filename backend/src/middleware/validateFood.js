/**
 * Express middleware that validates all food fields before the route handler runs.
 * Errors block the request (400). Warnings are attached to req.warnings
 * so the route handler can include them in the response body.
 */

const { validateFood: validate } = require('../validators/foodValidator')

function validateFood(opts = {}) {
  return (req, res, next) => {
    const { errors, warnings } = validate(req.body, opts)
    if (errors.length) {
      return res.status(400).json({ success: false, message: errors[0] })
    }
    req.warnings = warnings
    next()
  }
}

module.exports = validateFood
