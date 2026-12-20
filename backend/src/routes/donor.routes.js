const router = require("express").Router();
const auth = require("../middleware/auth.middleware");
const role = require("../middleware/role.middleware");
const { validate, createDonorRules, updateDonorRules } = require("../middleware/validate.middleware");
const {
  createDonor,
  listDonors,
  getDonor,
  updateDonor,
  deleteDonor,
} = require("../controllers/donor.controller");

// Anyone auth'd can register a new donor (donor, ngo, volunteer, admin)
router.post("/", auth, role("donor", "ngo", "volunteer", "admin"), validate(createDonorRules), createDonor);

// Admin-only: list, view, update, delete donor records
router.get("/", auth, role("admin"), listDonors);
router.get("/:id", auth, role("admin"), getDonor);
router.put("/:id", auth, role("admin"), validate(updateDonorRules), updateDonor);
router.delete("/:id", auth, role("admin"), deleteDonor);

module.exports = router;
