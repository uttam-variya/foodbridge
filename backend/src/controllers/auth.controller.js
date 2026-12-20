const User = require("../models/user.model");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { notify } = require("../utils/notify");

// Case-insensitive exact lookup so the check catches differently-cased
// emails, including ones stored before emails were normalized.
const findUserByEmail = (email) => {
  const escaped = email.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return User.findOne({ email: { $regex: new RegExp(`^${escaped}$`, "i") } });
};

// Roles that can self-register through the public API. "admin" requires
// a valid invite code to prevent unauthorized access.
const PUBLIC_ROLES = ["donor", "ngo", "volunteer"];
const ADMIN_ROLES = ["admin"];
const ADMIN_INVITE_CODE = process.env.ADMIN_INVITE_CODE || "";

const toSafeUser = (user) => {
  const safe = user.toObject();
  delete safe.password;
  return safe;
};

// Register  (validation handled by validate middleware)
exports.register = async (req, res, next) => {
  try {
    const { name, email, password, role, orgName } = req.body;

    // Normalize so the duplicate check is case/whitespace-insensitive
    const normalizedEmail = String(email).trim().toLowerCase();

    const exists = await findUserByEmail(normalizedEmail);
    if (exists) {
      return res.status(400).json({ success: false, message: "User already exists" });
    }

    const hash = await bcrypt.hash(password, 10);

    // Validate role access
    let safeRole;
    if (PUBLIC_ROLES.includes(role)) {
      safeRole = role;
    } else if (ADMIN_ROLES.includes(role)) {
      // Admin requires a valid invite code
      if (!ADMIN_INVITE_CODE) {
        return res.status(403).json({ success: false, message: "Admin registration is currently disabled" });
      }
      const { adminCode } = req.body;
      if (adminCode !== ADMIN_INVITE_CODE) {
        return res.status(403).json({ success: false, message: "Invalid admin invite code" });
      }
      safeRole = "admin";
    } else {
      safeRole = "donor";
    }

    // NGOs need admin approval before they can use the platform.
    // Admins are always active.
    const status = safeRole === "ngo" ? "pending" : "active";

    const user = await User.create({
      name: String(name).trim(),
      email: normalizedEmail,
      password: hash,
      role: safeRole,
      orgName: orgName ? String(orgName).trim() : undefined,
      status
    });

    // Notify admins when a new volunteer registers
    if (safeRole === "volunteer") {
      const admins = await User.find({ role: "admin" }).select("_id");
      for (const admin of admins) {
        await notify({
          recipient: admin._id,
          sender: user._id,
          type: "volunteer_registered",
          title: "New Volunteer Registration",
          message: `New volunteer ${user.name} has registered and is waiting for approval.`,
          link: "/admin/users",
          priority: "normal",
          category: "account",
        });
      }
    }

    res.status(201).json({
      success: true,
      message: "User registered",
      data: toSafeUser(user)
    });
  } catch (err) {
    // Backstop for race conditions / case variants that slip past the check
    if (err && err.code === 11000) {
      return res.status(400).json({ success: false, message: "User already exists" });
    }
    next(err);
  }
};

// Login  (validation handled by validate middleware)
exports.login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    const normalizedEmail = String(email).trim().toLowerCase();
    // Password is select:false on the schema — pull it in explicitly.
    const user = await findUserByEmail(normalizedEmail).select("+password");

    if (!user) return res.status(404).json({ success: false, message: "User not found" });

    // A rejected NGO cannot sign in. (Pending NGOs may sign in — the
    // frontend shows them an approval screen instead of the panel.)
    if (user.status === "rejected") {
      return res.status(403).json({ success: false, message: "Your NGO account was rejected by the administrator" });
    }

    const match = await bcrypt.compare(password, user.password);

    if (!match) return res.status(401).json({ success: false, message: "Invalid credentials" });

    const token = jwt.sign(
      { id: user._id, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: "1d" }
    );

    res.json({
      success: true,
      token,
      user: toSafeUser(user)
    });
  } catch (err) {
    next(err);
  }
};

// Update own profile  (validation handled by validate middleware)
exports.updateProfile = async (req, res, next) => {
  try {
    const { name, email, orgName } = req.body;
    const updates = {};

    if (name !== undefined) updates.name = String(name).trim();
    if (orgName !== undefined) updates.orgName = orgName ? String(orgName).trim() : undefined;

    if (email !== undefined) {
      const normalizedEmail = String(email).trim().toLowerCase();
      // Check if another user already has this email
      const existing = await findUserByEmail(normalizedEmail);
      if (existing && String(existing._id) !== req.user.id) {
        return res.status(400).json({ success: false, message: "Email already in use" });
      }
      updates.email = normalizedEmail;
    }

    const user = await User.findByIdAndUpdate(req.user.id, updates, { new: true, runValidators: true });
    if (!user) return res.status(404).json({ success: false, message: "User not found" });

    res.json({ success: true, message: "Profile updated", data: toSafeUser(user) });
  } catch (err) {
    if (err && err.code === 11000) {
      return res.status(400).json({ success: false, message: "Email already in use" });
    }
    next(err);
  }
};

// Current user profile (used to restore a session on page reload)
exports.me = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id);

    if (!user) return res.status(404).json({ success: false, message: "User not found" });

    res.json({
      success: true,
      data: toSafeUser(user)
    });
  } catch (err) {
    next(err);
  }
};