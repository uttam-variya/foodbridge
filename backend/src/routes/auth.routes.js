const router = require("express").Router();
const auth = require("../middleware/auth.middleware");
const rateLimit = require("../middleware/rateLimit.middleware");
const { validate, registerRules, loginRules, updateProfileRules } = require("../middleware/validate.middleware");
const { register, login, me, updateProfile } = require("../controllers/auth.controller");

// Max 5 registrations per IP per minute
router.post("/register", rateLimit({ windowMs: 60_000, max: 5 }), validate(registerRules), register);

// Max 10 login attempts per IP per minute
router.post("/login", rateLimit({ windowMs: 60_000, max: 10 }), validate(loginRules), login);
router.get("/me", auth, me);
router.put("/me", auth, validate(updateProfileRules), updateProfile);

module.exports = router;