const router = require("express").Router();
const auth = require("../middleware/auth.middleware");
const role = require("../middleware/role.middleware");
const { listUsers, getUser, createUser, updateUser, setUserStatus, deleteUser, getVolunteers } = require("../controllers/user.controller");

router.get("/", auth, role("admin"), listUsers);
router.get("/volunteers", auth, role("ngo", "admin"), getVolunteers);
router.get("/:id", auth, role("admin"), getUser);
router.post("/", auth, role("admin"), createUser);
router.put("/:id/approval", auth, role("admin"), setUserStatus);
router.put("/:id", auth, role("admin"), updateUser);
router.delete("/:id", auth, role("admin"), deleteUser);

module.exports = router;
