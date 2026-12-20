const Notification = require("../models/notification.model");
const User = require("../models/user.model");

/**
 * Helper to create a notification.
 *
 * Checks the recipient's notificationPreferences before creating.
 * If the preference for this type is explicitly set to false, the
 * notification is skipped. Missing preferences default to true.
 *
 * @param {Object} opts
 * @param {string} opts.recipient  – userId to receive the notification
 * @param {string|null} opts.sender – userId who triggered it (null = system)
 * @param {string} opts.type       – notification type enum
 * @param {string} opts.title      – short headline
 * @param {string} opts.message    – longer description
 * @param {string|null} opts.link  – frontend route to navigate to
 * @param {string} [opts.priority] – low | normal | high | urgent (default: normal)
 * @param {string} [opts.category] – donation | account | system (default: system)
 */
async function notify({ recipient, sender = null, type, title, message, link = null, priority = "normal", category = "system" }) {
  try {
    const user = await User.findById(recipient).select("name notificationPreferences");
    if (!user) return;

    // --- In-app notification ---
    let sendInApp = true;
    if (user.notificationPreferences) {
      const pref = user.notificationPreferences.get(type);
      if (pref === false) sendInApp = false;
    }

    if (sendInApp) {
      await Notification.create({ recipient, sender, type, title, message, link, priority, category });
    }
  } catch (err) {
    // Notification failures should never break the main flow
    console.error("Failed to create notification:", err.message);
  }
}

module.exports = { notify };
