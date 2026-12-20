/**
 * Mongoose schema-level validators for the Food model.
 * Safety net behind the route-level validation in foodValidator.js.
 * Dates in the schema are Date type, so compare as dates, not strings.
 */

const { EXPIRY_WARNING_DAYS } = require('../config/constants')

const startOfToday = () => {
  const d = new Date()
  d.setHours(0, 0, 0, 0)
  return d
}

function applyFoodValidators(schema) {
  schema.virtual('dateWarning').get(function () {
    const pd = this.packagingDate
    const ed = this.expiryDate
    if (pd && ed && ed > pd) {
      const days = Math.round((ed - pd) / (1000 * 60 * 60 * 24))
      if (days > EXPIRY_WARNING_DAYS) {
        return `Expiry is ${days} days after packaging (threshold: ${EXPIRY_WARNING_DAYS} days). Please verify the dates are correct.`
      }
    }
    return null
  })

  schema.path('packagingDate').validate({
    validator: function (val) {
      if (!val) return true
      if (!this.isNew && !this.isModified('packagingDate')) return true
      return val <= new Date()
    },
    message: 'Packaging date cannot be in the future',
  })

  schema.path('packagingDate').validate({
    validator: function (val) {
      if (!val || !this.expiryDate) return true
      return val < this.expiryDate
    },
    message: 'Packaging date must be before the expiry date',
  })

  schema.path('expiryDate').validate({
    validator: function (val) {
      if (!val) return true
      if (!this.isNew && !this.isModified('expiryDate')) return true
      return val >= startOfToday()
    },
    message: 'Expiry date must be today or later',
  })

  schema.path('expiryDate').validate({
    validator: function (val) {
      if (!val || !this.packagingDate) return true
      return val > this.packagingDate
    },
    message: 'Expiry date must be after the packaging date',
  })

  schema.path('foodType').validate({
    validator: function (val) {
      if (!val) return true
      return ['Veg', 'Non-Veg'].includes(val)
    },
    message: 'Food type must be Veg or Non-Veg',
  })
}

module.exports = { applyFoodValidators }
