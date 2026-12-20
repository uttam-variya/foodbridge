const router = require("express").Router();
const auth = require("../middleware/auth.middleware");
const role = require("../middleware/role.middleware");
const { validate, addFoodRules, updateFoodRules, assignVolunteerRules, foodListQueryRules } = require("../middleware/validate.middleware");
const validateFood = require("../middleware/validateFood");
const {
  addFood,
  getFoods,
  getFood,
  getMine,
  acceptFood,
  rejectFood,
  completeFood,
  updateFood,
  deleteFood,
  foodStats,
  assignVolunteer,
  unassignVolunteer,
  getAssignments
} = require("../controllers/food.controller");

router.post("/add", auth, role("donor"), validate(addFoodRules), validateFood(), addFood);
router.get("/", auth, validate(foodListQueryRules, "query"), getFoods);
router.get("/mine", auth, role("ngo", "volunteer"), validate(foodListQueryRules, "query"), getMine);
router.get("/assignments", auth, role("volunteer"), validate(foodListQueryRules, "query"), getAssignments);
router.get("/stats", auth, role("admin"), foodStats);
router.get("/:id", auth, getFood);
router.put("/accept/:id", auth, role("ngo"), acceptFood);
router.put("/reject/:id", auth, role("ngo"), rejectFood);
router.put("/complete/:id", auth, completeFood);
router.put("/assign-volunteer/:id", auth, role("ngo", "admin"), validate(assignVolunteerRules), assignVolunteer);
router.put("/unassign-volunteer/:id", auth, role("ngo", "admin"), unassignVolunteer);
// Owner (or admin) can edit donation fields — declared after the
// /accept and /complete paths so those win on path matching.
router.put("/:id", auth, validate(updateFoodRules), validateFood({ isEdit: true }), updateFood);
router.delete("/:id", auth, deleteFood);

module.exports = router;
