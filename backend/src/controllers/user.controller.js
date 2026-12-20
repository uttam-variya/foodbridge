const mongoose = require("mongoose");
const User = require("../models/user.model");
const Food = require("../models/food.model");
const bcrypt = require("bcryptjs");
const { notify } = require("../utils/notify");

// Case-insensitive exact lookup so the duplicate check catches differently-
// cased emails, including ones stored before emails were normalized.
const findUserByEmail = (email) => {
  const escaped = email.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return User.findOne({ email: { $regex: new RegExp(`^${escaped}$`, "i") } });
};

// List all users with their donation count (admin only — enforced at route level)
exports.listUsers = async (req, res, next) => {
  try {
    const users = await User.find().select("-password").sort({ createdAt: -1 });

    const counts = await Food.aggregate([
      { $group: { _id: "$donor", count: { $sum: 1 } } }
    ]);
    const countMap = {};
    counts.forEach((c) => {
      countMap[String(c._id)] = c.count;
    });

    // Counts of donations each user has claimed (relevant for NGOs).
    const acceptedCounts = await Food.aggregate([
      { $group: { _id: "$acceptedBy", count: { $sum: 1 } } }
    ]);
    const acceptedMap = {};
    acceptedCounts.forEach((c) => {
      if (c._id) acceptedMap[String(c._id)] = c.count;
    });

    const data = users.map((u) => ({
      ...u.toObject(),
      donations: countMap[String(u._id)] || 0,
      accepted: acceptedMap[String(u._id)] || 0
    }));

    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
};

// Get a single user together with their donation history (admin only —
// enforced at route level). "posted" lists donations the user listed as a
// donor; "claimed" lists donations the user accepted as an NGO.
exports.getUser = async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(404).json({ success: false, message: "User not found" });
    }

    const user = await User.findById(req.params.id).select("-password");

    if (!user) {
      return res.status(404).json({ success: false, message: "User not found" });
    }

    const [posted, claimed] = await Promise.all([
      Food.find({ donor: user._id })
        .populate("acceptedBy", "name orgName")
        .sort({ createdAt: -1 }),
      Food.find({ acceptedBy: user._id })
        .populate("donor", "name")
        .sort({ createdAt: -1 })
    ]);

    res.json({
      success: true,
      data: {
        user: user.toObject(),
        posted,
        claimed
      }
    });
  } catch (err) {
    next(err);
  }
};

// Create a new user on behalf of a donor or NGO (admin only — enforced at
// route level). Users created by an admin are immediately "active": the
// approval workflow only applies to NGOs that self-register.
exports.createUser = async (req, res, next) => {
  try {
    const { name, email, password, role, orgName } = req.body;

    if (!name || !String(name).trim() || !email || !password) {
      return res.status(400).json({
        success: false,
        message: "Name, email and password are required"
      });
    }

    const normalizedEmail = String(email).trim().toLowerCase();

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
      return res.status(400).json({ success: false, message: "Invalid email format" });
    }

    if (typeof password !== "string" || password.trim().length < 6) {
      return res.status(400).json({ success: false, message: "Password must be at least 6 characters" });
    }

    if (!["donor", "ngo", "volunteer", "admin"].includes(role)) {
      return res.status(400).json({ success: false, message: "Invalid role" });
    }

    if (role === "ngo" && (!orgName || !String(orgName).trim())) {
      return res.status(400).json({ success: false, message: "Organisation name is required for NGO users" });
    }

    const exists = await findUserByEmail(normalizedEmail);
    if (exists) {
      return res.status(400).json({ success: false, message: "User already exists" });
    }

    const hash = await bcrypt.hash(password, 10);

    const user = await User.create({
      name: String(name).trim(),
      email: normalizedEmail,
      password: hash,
      role,
      orgName: orgName ? String(orgName).trim() : undefined,
      status: "active"
    });

    const safe = user.toObject();
    delete safe.password;

    res.status(201).json({
      success: true,
      message: "User created",
      data: safe
    });
  } catch (err) {
    if (err && err.code === 11000) {
      return res.status(400).json({ success: false, message: "User already exists" });
    }
    next(err);
  }
};

// Update a user's profile (admin only).
exports.updateUser = async (req, res, next) => {
  try {
    const { name, email, role, orgName, status, password } = req.body;
    const user = await User.findById(req.params.id);

    if (!user) {
      return res.status(404).json({ success: false, message: "User not found" });
    }

    if (name !== undefined && String(name).trim()) {
      user.name = String(name).trim();
    }

    if (email !== undefined && String(email).trim()) {
      const normalizedEmail = String(email).trim().toLowerCase();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
        return res.status(400).json({ success: false, message: "Invalid email format" });
      }
      if (normalizedEmail !== user.email) {
        const exists = await findUserByEmail(normalizedEmail);
        if (exists) {
          return res.status(400).json({ success: false, message: "Email already in use" });
        }
        user.email = normalizedEmail;
      }
    }

    if (role !== undefined) {
      if (!["donor", "ngo", "volunteer", "admin"].includes(role)) {
        return res.status(400).json({ success: false, message: "Invalid role" });
      }
      user.role = role;
    }

    if (orgName !== undefined) {
      user.orgName = String(orgName).trim() || null;
    }

    if (status !== undefined) {
      if (!["active", "pending", "rejected"].includes(status)) {
        return res.status(400).json({ success: false, message: "Invalid status" });
      }
      user.status = status;
    }

    // Optional password reset — an empty/absent value keeps the current one.
    if (password !== undefined && typeof password === "string" && password.trim().length > 0) {
      if (password.trim().length < 6) {
        return res.status(400).json({ success: false, message: "Password must be at least 6 characters" });
      }
      user.password = await bcrypt.hash(password, 10);
    }

    await user.save();

    const safe = user.toObject();
    delete safe.password;

    res.json({
      success: true,
      message: "User updated",
      data: safe
    });
  } catch (err) {
    next(err);
  }
};

// Delete a user and their donations (admin only)
exports.deleteUser = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);

    if (!user) {
      return res.status(404).json({ success: false, message: "User not found" });
    }

    if (String(user._id) === String(req.user.id)) {
      return res.status(400).json({ success: false, message: "You cannot delete your own account" });
    }

    // If an NGO is deleted, release the donations it had claimed back to
    // "pending" so other NGOs can accept them.
    await Food.updateMany(
      { acceptedBy: user._id, status: "accepted" },
      { status: "pending", acceptedBy: null }
    );

    // If a volunteer is deleted, unassign them from any donations.
    await Food.updateMany(
      { volunteer: user._id },
      { volunteer: null }
    );

    // Remove donations posted by this user so nothing dangles.
    await Food.deleteMany({ donor: user._id });
    await user.deleteOne();

    res.json({
      success: true,
      message: "User deleted"
    });
  } catch (err) {
    next(err);
  }
};

// Approve or reject an NGO account (admin only — enforced at route level)
exports.setUserStatus = async (req, res, next) => {
  try {
    const { status } = req.body;

    if (!["active", "rejected"].includes(status)) {
      return res.status(400).json({ success: false, message: "Status must be 'active' or 'rejected'" });
    }

    const user = await User.findById(req.params.id);

    if (!user) {
      return res.status(404).json({ success: false, message: "User not found" });
    }

    if (user.role !== "ngo") {
      return res.status(400).json({ success: false, message: "Only NGO accounts can be approved or rejected" });
    }

    user.status = status;
    await user.save();

    // Notify the NGO user about the decision
    await notify({
      recipient: user._id,
      sender: req.user.id,
      type: status === "active" ? "ngo_approved" : "ngo_rejected",
      title: status === "active" ? "NGO account approved" : "NGO account rejected",
      message:
        status === "active"
          ? `Your NGO account${user.orgName ? ` (${user.orgName})` : ""} has been approved. You can now accept donations.`
          : `Your NGO account${user.orgName ? ` (${user.orgName})` : ""} has been rejected. Please contact support for more information.`,
      link: "/ngo"
    });

    const safe = user.toObject();
    delete safe.password;

    res.json({
      success: true,
      message: status === "active" ? "NGO approved" : "NGO rejected",
      data: safe
    });
  } catch (err) {
    next(err);
  }
};

// List active volunteers (NGO and admin only — enforced at route level)
exports.getVolunteers = async (req, res, next) => {
  try {
    const volunteers = await User.find({ role: "volunteer", status: "active" })
      .select("name email")
      .sort({ name: 1 });

    res.json({ success: true, data: volunteers });
  } catch (err) {
    next(err);
  }
};
