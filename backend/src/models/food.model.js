const mongoose = require("mongoose");
const { applyFoodValidators } = require("../validators/foodMongooseValidator");

const foodSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, "Title is required"],
    trim: true
  },
  quantity: {
    type: String,
    required: [true, "Quantity is required"],
    trim: true
  },
  location: {
    type: String,
    required: [true, "Location is required"],
    trim: true
  },
  // Food photo (base64 data URL or URL string)
  image: {
    type: String,
    default: null
  },
  // When the food expires
  expiryDate: {
    type: Date,
    default: null
  },
  // When the food was packaged / prepared
  packagingDate: {
    type: Date,
    default: null
  },
  // Veg or Non-veg
  foodType: {
    type: String,
    enum: ["Veg", "Non-Veg"],
    default: "Veg"
  },
  status: {
    type: String,
    enum: ["pending", "accepted", "completed"],
    default: "pending"
  },
  donor: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true
  },
  // The NGO that accepted the donation — recorded so we can show
  // each NGO "my pickups" and prevent double-accepting.
  acceptedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    default: null
  },
  // The volunteer assigned by the NGO or admin to handle pickup/delivery.
  volunteer: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    default: null
  },
  // NGOs that rejected/skipped this donation — keeps it hidden from their list
  // while remaining visible to other NGOs.
  hiddenBy: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: "User"
  }]
}, { timestamps: true, toJSON: { virtuals: true }, toObject: { virtuals: true } });

applyFoodValidators(foodSchema);

module.exports = mongoose.model("Food", foodSchema);
