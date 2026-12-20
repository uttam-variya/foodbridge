const router = require("express").Router();
const auth = require("../middleware/auth.middleware");
const {
  getNotifications,
  getUnreadCount,
  markAsRead,
  markAllAsRead,
  deleteNotification,
  getPreferences,
  updatePreferences,
} = require("../controllers/notification.controller");

router.get("/", auth, getNotifications);
router.get("/unread-count", auth, getUnreadCount);
router.get("/preferences", auth, getPreferences);
router.put("/preferences", auth, updatePreferences);
router.put("/read-all", auth, markAllAsRead);
router.put("/:id/read", auth, markAsRead);
router.delete("/:id", auth, deleteNotification);

module.exports = router;
