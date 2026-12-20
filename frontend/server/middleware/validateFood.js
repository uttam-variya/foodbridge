/**
 * Express middleware that validates all food fields before the route handler runs.
 *
 * Errors block the request (400). Warnings are attached to req.warnings
 * so the route handler can include them in the response body.
 *
 * Usage:
 *
 *   const validateFood = require('./middleware/validateFood')
 *
 *   // POST /food/add  (all fields required)
 *   router.post('/add', validateFood(), (req, res) => {
 *     // req.body is guaranteed to have valid dates
 *     // req.warnings may contain non-blocking warnings like the expiry threshold
 *     // ... create food
 *     res.json({ success: true, data: food, warnings: req.warnings })
 *   })
 *
 *   // PUT /food/:id  (partial update — text fields optional)
 *   router.put('/:id', validateFood({ isEdit: true }), (req, res) => {
 *     // ... update food
 *     res.json({ success: true, data: food, warnings: req.warnings })
 *   })
 */

const { validateFood: validate } = require('../validators/foodValidator')

/**
 * @param {object} [opts]
 * @param {boolean} [opts.isEdit=false] - Set true for PUT routes where fields are optional
 */
function validateFood(opts = {}) {
  return (req, res, next) => {
    const { errors, warnings } = validate(req.body, opts)
    if (errors.length) {
      return res.status(400).json({ success: false, message: errors[0] })
    }
    // Attach warnings so the route handler can include them in the response
    req.warnings = warnings
    next()
  }
}

module.exports = validateFood
