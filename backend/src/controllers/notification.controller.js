const Notification = require("../models/notification.model");
const User = require("../models/user.model");

// Default notification preferences — every type enabled.
const DEFAULT_PREFS = {
  food_added: true,
  food_accepted: true,
  food_completed: true,
  food_deleted: true,
  donor_registered: true,
  ngo_registered: true,
  ngo_approved: true,
  ngo_rejected: true,
  user_created: true,
  user_deleted: true,
  volunteer_registered: true,
  volunteer_assigned: true,
  volunteer_unassigned: true,
  system: true,
};

// Get all notifications for the current user (newest first)
exports.getNotifications = async (req, res, next) => {
  try {
    const notifications = await Notification.find({ recipient: req.user.id })
      .populate("sender", "name email role")
      .sort({ createdAt: -1 })
      .limit(50);

    const unreadCount = await Notification.countDocuments({
      recipient: req.user.id,
      read: false,
    });

    res.json({
      success: true,
      data: { notifications, unreadCount },
    });
  } catch (err) {
    next(err);
  }
};

// Get only unread notifications (for the bell badge)
exports.getUnreadCount = async (req, res, next) => {
  try {
    const unreadCount = await Notification.countDocuments({
      recipient: req.user.id,
      read: false,
    });

    res.json({ success: true, data: { unreadCount } });
  } catch (err) {
    next(err);
  }
};

// Mark one notification as read
exports.markAsRead = async (req, res, next) => {
  try {
    const notification = await Notification.findOneAndUpdate(
      { _id: req.params.id, recipient: req.user.id },
      { read: true },
      { new: true }
    );

    if (!notification) {
      return res
        .status(404)
        .json({ success: false, message: "Notification not found" });
    }

    res.json({ success: true, data: notification });
  } catch (err) {
    next(err);
  }
};

// Mark all notifications as read
exports.markAllAsRead = async (req, res, next) => {
  try {
    await Notification.updateMany(
      { recipient: req.user.id, read: false },
      { read: true }
    );

    res.json({ success: true, message: "All notifications marked as read" });
  } catch (err) {
    next(err);
  }
};

// Get the current user's notification preferences
exports.getPreferences = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id).select("notificationPreferences emailNotificationPreferences");
    if (!user) {
      return res.status(404).json({ success: false, message: "User not found" });
    }

    // Merge stored prefs with defaults so new types are always present
    const stored = user.notificationPreferences || {};
    const preferences = { ...DEFAULT_PREFS };
    for (const [key, val] of Object.entries(stored)) {
      preferences[key] = val;
    }

    const storedEmail = user.emailNotificationPreferences || {};
    const emailPreferences = { ...DEFAULT_PREFS };
    for (const [key, val] of Object.entries(storedEmail)) {
      emailPreferences[key] = val;
    }

    res.json({ success: true, data: { preferences, emailPreferences } });
  } catch (err) {
    next(err);
  }
};

// Update the current user's notification preferences
exports.updatePreferences = async (req, res, next) => {
  try {
    const { preferences, emailPreferences } = req.body;

    const update = {};

    // In-app notification preferences
    if (preferences && typeof preferences === "object") {
      const allowed = {};
      for (const key of Object.keys(DEFAULT_PREFS)) {
        if (key in preferences) {
          allowed[key] = Boolean(preferences[key]);
        }
      }
      update.notificationPreferences = allowed;
    }

    // Email notification preferences
    if (emailPreferences && typeof emailPreferences === "object") {
      const allowed = {};
      for (const key of Object.keys(DEFAULT_PREFS)) {
        if (key in emailPreferences) {
          allowed[key] = Boolean(emailPreferences[key]);
        }
      }
      update.emailNotificationPreferences = allowed;
    }

    if (Object.keys(update).length === 0) {
      return res.status(400).json({ success: false, message: "preferences or emailPreferences object is required" });
    }

    const user = await User.findByIdAndUpdate(
      req.user.id,
      update,
      { new: true }
    ).select("notificationPreferences emailNotificationPreferences");

    if (!user) {
      return res.status(404).json({ success: false, message: "User not found" });
    }

    // Return merged with defaults
    const mergedPrefs = { ...DEFAULT_PREFS, ...user.notificationPreferences };
    const mergedEmailPrefs = { ...DEFAULT_PREFS, ...user.emailNotificationPreferences };

    res.json({ success: true, data: { preferences: mergedPrefs, emailPreferences: mergedEmailPrefs }, message: "Preferences updated" });
  } catch (err) {
    next(err);
  }
};

// Delete a single notification
exports.deleteNotification = async (req, res, next) => {
  try {
    const notification = await Notification.findOneAndDelete({
      _id: req.params.id,
      recipient: req.user.id,
    });

    if (!notification) {
      return res
        .status(404)
        .json({ success: false, message: "Notification not found" });
    }

    res.json({ success: true, message: "Notification deleted" });
  } catch (err) {
    next(err);
  }
};
