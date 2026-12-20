const router = require("express").Router();
const auth = require("../middleware/auth.middleware");
const role = require("../middleware/role.middleware");
const {
  createNgo,
  listNgos,
  getNgo,
  updateNgo,
  deleteNgo,
} = require("../controllers/ngo.controller");

// Public: NGO self-registration (called after auth.register by frontend)
router.post("/", auth, createNgo);

// Admin-only: list, view, update, delete NGO records
router.get("/", auth, role("admin"), listNgos);
router.get("/:id", auth, role("admin"), getNgo);
router.put("/:id", auth, role("admin"), updateNgo);
router.delete("/:id", auth, role("admin"), deleteNgo);

module.exports = router;
