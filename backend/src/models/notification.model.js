const mongoose = require("mongoose");

const notificationSchema = new mongoose.Schema(
  {
    recipient: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    // Who triggered the notification (null for system-generated)
    sender: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
    type: {
      type: String,
      enum: [
        "food_added",
        "food_accepted",
        "food_completed",
        "food_deleted",
        "donor_registered",
        "ngo_registered",
        "ngo_approved",
        "ngo_rejected",
        "user_created",
        "user_deleted",
        "volunteer_registered",
        "volunteer_assigned",
        "volunteer_unassigned",
        "system",
      ],
      required: true,
    },
    // Priority level: low, normal, high, urgent
    priority: {
      type: String,
      enum: ["low", "normal", "high", "urgent"],
      default: "normal",
    },
    // Category for filtering/sorting notifications
    category: {
      type: String,
      enum: ["donation", "account", "system"],
      default: "system",
    },
    title: { type: String, required: true, trim: true },
    message: { type: String, required: true, trim: true },
    // Optional link to navigate to (e.g. "/admin/foods" or "/donor")
    link: { type: String, default: null },
    read: { type: Boolean, default: false },
  },
  { timestamps: true }
);

// Index for fast lookups by recipient + unread status
notificationSchema.index({ recipient: 1, read: 1, createdAt: -1 });
// Index for filtering by category
notificationSchema.index({ recipient: 1, category: 1, createdAt: -1 });
// Index for sorting by priority
notificationSchema.index({ recipient: 1, priority: 1, createdAt: -1 });
// TTL index: auto-delete notifications older than 30 days
notificationSchema.index({ createdAt: 1 }, { expireAfterSeconds: 30 * 24 * 60 * 60 });

module.exports = mongoose.model("Notification", notificationSchema);
