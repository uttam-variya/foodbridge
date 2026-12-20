const mongoose = require("mongoose");

const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  email: {
    type: String,
    unique: true,
    lowercase: true,
    trim: true
  },
  // select: false — the hash is never sent to the client unless
  // explicitly requested with .select("+password") (used in login).
  password: {
    type: String,
    select: false
  },
  role: {
    type: String,
    enum: ["donor", "ngo", "volunteer", "admin"],
    default: "donor"
  },
  // Optional organisation name (useful for NGOs).
  orgName: { type: String, trim: true },
  // NGO approval workflow: NGOs register as "pending" until an admin
  // approves ("active") or rejects them. Donors/admins are always active.
  status: {
    type: String,
    enum: ["active", "pending", "rejected"],
    default: "active"
  },
  // Per-type in-app notification preferences. Each key maps to a boolean.
  // Defaults are applied at the model level so existing documents keep
  // receiving every notification until the user opts out.
  notificationPreferences: {
    type: Map,
    of: Boolean,
    default: undefined
  },
  // Per-type email notification preferences.
  emailNotificationPreferences: {
    type: Map,
    of: Boolean,
    default: undefined
  }
}, { timestamps: true });

module.exports = mongoose.model("User", userSchema);