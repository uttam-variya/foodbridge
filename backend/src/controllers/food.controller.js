const Food = require("../models/food.model");
const User = require("../models/user.model");
const { notify } = require("../utils/notify");

const VALID_SORT_FIELDS = ["createdAt", "title", "quantity", "location", "expiryDate", "status"];

const POPULATE_DONOR = { path: "donor", select: "name email" };
const POPULATE_NGO = { path: "acceptedBy", select: "name email" };
const POPULATE_VOLUNTEER = { path: "volunteer", select: "name email" };

// The donor who posted the food, the NGO that accepted it, the assigned
// volunteer, or an admin.
const isOwnerOrAdmin = (req, food) =>
  req.user.role === "admin" ||
  String(food.donor) === String(req.user.id) ||
  (food.acceptedBy && String(food.acceptedBy) === String(req.user.id)) ||
  (food.volunteer && String(food.volunteer) === String(req.user.id));

// Donor adds food  (validation handled by validate middleware)
exports.addFood = async (req, res, next) => {
  try {
    const { title, quantity, location, image, expiryDate, packagingDate, foodType } = req.body;

    const food = await Food.create({
      title: String(title).trim(),
      quantity: String(quantity).trim(),
      location: String(location).trim(),
      image: image || null,
      expiryDate: expiryDate ? new Date(expiryDate) : null,
      packagingDate: packagingDate ? new Date(packagingDate) : null,
      foodType: foodType || "Veg",
      donor: req.user.id
    });

    await food.populate(POPULATE_DONOR);

    // Notify admins and NGOs about the new donation
    const recipients = await User.find({ role: { $in: ["admin", "ngo"] }, status: "active" }).select("_id role");
    for (const user of recipients) {
      await notify({
        recipient: user._id,
        sender: req.user.id,
        type: "food_added",
        title: "New donation listed",
        message: `${food.donor?.name || "A donor"} listed "${food.title}" (${food.quantity}) at ${food.location}.`,
        link: user.role === "admin" ? "/admin/foods" : "/ngo"
      });
    }

    res.status(201).json({
      success: true,
      message: "Food added",
      data: food,
      warnings: req.warnings || []
    });
  } catch (err) {
    next(err);
  }
};

// Role-aware listing:
//   admin     -> every donation
//   ngo       -> donations waiting to be claimed (status "pending")
//   volunteer -> donations waiting to be claimed (status "pending")
//   donor     -> that donor's own donations
// Query params: ?status= ?page= ?limit= ?sort= ?order= ?search=
exports.getFoods = async (req, res, next) => {
  try {
    const { status, search } = req.query;
    const page  = Math.max(1, parseInt(req.query.page, 10)  || 1);
    const limit = Math.min(100, Math.max(1, parseInt(req.query.limit, 10) || 20));
    const sortField = VALID_SORT_FIELDS.includes(req.query.sort) ? req.query.sort : "createdAt";
    const sortOrder = req.query.order === "asc" ? 1 : -1;
    const skip = (page - 1) * limit;

    const filter = {};
    if (status && ["pending", "accepted", "completed"].includes(status)) {
      filter.status = status;
    }
    if (search && typeof search === "string" && search.trim()) {
      const regex = new RegExp(search.trim(), "i");
      filter.$or = [{ title: regex }, { location: regex }];
    }

    let queryFilter;
    if (req.user.role === "admin") {
      queryFilter = filter;
    } else if (req.user.role === "ngo") {
      queryFilter = { ...filter, status: "pending", hiddenBy: { $ne: req.user.id } };
    } else if (req.user.role === "volunteer") {
      // Volunteers only see donations assigned to them — they cannot browse/pick up
      // pending donations. The NGO/admin assigns volunteers after accepting.
      queryFilter = { ...filter, volunteer: req.user.id };
    } else {
      queryFilter = { ...filter, donor: req.user.id };
    }

    const populateFields = req.user.role === "ngo"
      ? [POPULATE_DONOR]
      : [POPULATE_DONOR, POPULATE_NGO, POPULATE_VOLUNTEER];

    const [foods, total] = await Promise.all([
      Food.find(queryFilter)
        .populate(populateFields)
        .sort({ [sortField]: sortOrder })
        .skip(skip)
        .limit(limit),
      Food.countDocuments(queryFilter),
    ]);

    res.json({
      success: true,
      data: foods,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
        hasNext: page * limit < total,
        hasPrev: page > 1,
      },
    });
  } catch (err) {
    next(err);
  }
};

// NGO/volunteer's own accepted donations ("my pickups")
// Query params: ?page= ?limit= ?sort= ?order= ?search=
exports.getMine = async (req, res, next) => {
  try {
    const { search } = req.query;
    const page  = Math.max(1, parseInt(req.query.page, 10)  || 1);
    const limit = Math.min(100, Math.max(1, parseInt(req.query.limit, 10) || 20));
    const sortField = VALID_SORT_FIELDS.includes(req.query.sort) ? req.query.sort : "createdAt";
    const sortOrder = req.query.order === "asc" ? 1 : -1;
    const skip = (page - 1) * limit;

    let filter;
    if (req.user.role === "volunteer") {
      filter = {
        $or: [
          { volunteer: req.user.id },
          { acceptedBy: req.user.id }
        ]
      };
    } else {
      filter = { acceptedBy: req.user.id };
    }

    if (search && typeof search === "string" && search.trim()) {
      const regex = new RegExp(search.trim(), "i");
      filter.$and = filter.$and || [];
      filter.$and.push({ $or: [{ title: regex }, { location: regex }] });
    }

    const [foods, total] = await Promise.all([
      Food.find(filter)
        .populate([POPULATE_DONOR, POPULATE_NGO, POPULATE_VOLUNTEER])
        .sort({ [sortField]: sortOrder })
        .skip(skip)
        .limit(limit),
      Food.countDocuments(filter),
    ]);

    res.json({
      success: true,
      data: foods,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
        hasNext: page * limit < total,
        hasPrev: page > 1,
      },
    });
  } catch (err) {
    next(err);
  }
};

// NGO or volunteer accepts food — records who accepted it. The status check is part of
// the update itself (atomic) so two NGOs can never claim the same donation.
exports.acceptFood = async (req, res, next) => {
  try {
    const existing = await Food.findById(req.params.id);

    if (!existing) {
      return res.status(404).json({ success: false, message: "Food not found" });
    }

    if (existing.status !== "pending") {
      return res.status(400).json({ success: false, message: "This donation has already been claimed" });
    }

    const food = await Food.findOneAndUpdate(
      { _id: req.params.id, status: "pending" },
      { status: "accepted", acceptedBy: req.user.id },
      { new: true }
    );

    // Update returned nothing — another NGO claimed it in the same instant.
    if (!food) {
      return res.status(400).json({ success: false, message: "This donation was just claimed by someone else" });
    }

    await food.populate([POPULATE_DONOR, POPULATE_NGO, POPULATE_VOLUNTEER]);

    // Notify the donor that their donation was accepted
    await notify({
      recipient: food.donor._id,
      sender: req.user.id,
      type: "food_accepted",
      title: "Donation accepted",
      message: `Your donation "${food.title}" was accepted by ${food.acceptedBy?.name || "an NGO"}.`,
      link: "/donor"
    });

    res.json({
      success: true,
      message: "Food accepted",
      data: food
    });
  } catch (err) {
    next(err);
  }
};

// NGO or volunteer rejects/skips a pending donation — hides it from their list.
// Does NOT change the status so other NGOs can still claim it.
exports.rejectFood = async (req, res, next) => {
  try {
    const food = await Food.findById(req.params.id);

    if (!food) {
      return res.status(404).json({ success: false, message: "Food not found" });
    }

    if (food.status !== "pending") {
      return res.status(400).json({ success: false, message: "Can only reject pending donations" });
    }

    // Add the current user to hiddenBy (idempotent — $addToSet avoids duplicates)
    const updated = await Food.findByIdAndUpdate(
      req.params.id,
      { $addToSet: { hiddenBy: req.user.id } },
      { new: true }
    );

    await updated.populate([POPULATE_DONOR, POPULATE_NGO, POPULATE_VOLUNTEER]);

    res.json({
      success: true,
      message: "Donation rejected",
      data: updated
    });
  } catch (err) {
    next(err);
  }
};

// Mark food as completed (e.g. after delivery). Only the donor who posted
// it, the NGO that accepted it, or an admin can complete a donation.
exports.completeFood = async (req, res, next) => {
  try {
    const food = await Food.findById(req.params.id);

    if (!food) {
      return res.status(404).json({ success: false, message: "Food not found" });
    }

    if (!isOwnerOrAdmin(req, food)) {
      return res.status(403).json({ success: false, message: "You cannot complete this donation" });
    }

    if (food.status === "completed") {
      return res.status(400).json({ success: false, message: "This donation is already completed" });
    }

    food.status = "completed";
    const saved = await food.save();
    await saved.populate([POPULATE_DONOR, POPULATE_NGO, POPULATE_VOLUNTEER]);

    // ── Completion notifications ──────────────────────────────────────
    // 1) Admin  2) Donor  3) Volunteer (if assigned)
    // Do NOT notify the NGO who clicked "Mark as Complete".
    const ngoName = saved.acceptedBy?.name || "the NGO";

    // 1. Notify all admins
    const admins = await User.find({ role: "admin" }).select("_id");
    for (const admin of admins) {
      await notify({
        recipient: admin._id,
        sender: req.user.id,
        type: "food_completed",
        title: "Food Donation Completed",
        message: `Donation ${saved.title} has been successfully completed by ${ngoName}.`,
        link: "/admin/foods",
        priority: "normal",
        category: "donation",
      });
    }

    // 2. Notify the original donor
    if (saved.donor) {
      await notify({
        recipient: saved.donor._id,
        sender: req.user.id,
        type: "food_completed",
        title: "Food Donation Completed",
        message: `Your food donation ${saved.title} has been successfully completed by ${ngoName}. Thank you for helping reduce food waste!`,
        link: "/donor",
        priority: "normal",
        category: "donation",
      });
    }

    // 3. Notify the assigned volunteer (if one exists)
    if (saved.volunteer) {
      await notify({
        recipient: saved.volunteer._id,
        sender: req.user.id,
        type: "food_completed",
        title: "Food Donation Completed",
        message: `Your delivery of ${saved.title} to ${ngoName} has been successfully completed. Thank you for helping reduce food waste!`,
        link: "/volunteer/pickups",
        priority: "normal",
        category: "donation",
      });
    }

    res.json({
      success: true,
      message: "Food completed",
      data: saved
    });
  } catch (err) {
    next(err);
  }
};

// Delete food — only the donor who posted it or an admin
exports.deleteFood = async (req, res, next) => {
  try {
    const food = await Food.findById(req.params.id);

    if (!food) {
      return res.status(404).json({ success: false, message: "Food not found" });
    }

    if (req.user.role !== "admin" && String(food.donor) !== String(req.user.id)) {
      return res.status(403).json({ success: false, message: "You cannot delete this donation" });
    }

    // Notify admins about deletion (if deleted by donor)
    if (req.user.role !== "admin") {
      const admins = await User.find({ role: "admin" }).select("_id");
      for (const admin of admins) {
        await notify({
          recipient: admin._id,
          sender: req.user.id,
          type: "food_deleted",
          title: "Donation deleted",
          message: `A donation "${food.title}" was deleted by its donor.`,
          link: "/admin/foods"
        });
      }
    }

    await food.deleteOne();

    res.json({
      success: true,
      message: "Food deleted"
    });
  } catch (err) {
    next(err);
  }
};

// Fetch a single food by ID — any authenticated user can view
exports.getFood = async (req, res, next) => {
  try {
    const food = await Food.findById(req.params.id)
      .populate([POPULATE_DONOR, POPULATE_NGO, POPULATE_VOLUNTEER]);

    if (!food) {
      return res.status(404).json({ success: false, message: "Food not found" });
    }

    res.json({
      success: true,
      data: food
    });
  } catch (err) {
    next(err);
  }
};

// Donor (or admin) edits the fields of their donation
exports.updateFood = async (req, res, next) => {
  try {
    const food = await Food.findById(req.params.id);

    if (!food) {
      return res.status(404).json({ success: false, message: "Food not found" });
    }

    if (req.user.role !== "admin" && String(food.donor) !== String(req.user.id)) {
      return res.status(403).json({ success: false, message: "You cannot edit this donation" });
    }

    if (food.status === "completed") {
      return res.status(400).json({ success: false, message: "Cannot edit a completed donation" });
    }

    const { title, quantity, location, image, expiryDate, packagingDate, foodType } = req.body;
    if (title !== undefined) food.title = String(title).trim();
    if (quantity !== undefined) food.quantity = String(quantity).trim();
    if (location !== undefined) food.location = String(location).trim();
    if (image !== undefined) food.image = image || null;
    if (expiryDate !== undefined) food.expiryDate = expiryDate ? new Date(expiryDate) : null;
    if (packagingDate !== undefined) food.packagingDate = packagingDate ? new Date(packagingDate) : null;
    if (foodType !== undefined) food.foodType = foodType;

    const saved = await food.save();
    await saved.populate([POPULATE_DONOR, POPULATE_NGO, POPULATE_VOLUNTEER]);

    res.json({
      success: true,
      message: "Food updated",
      data: saved,
      warnings: req.warnings || []
    });
  } catch (err) {
    next(err);
  }
};

// Platform overview for admins
exports.foodStats = async (req, res, next) => {
  try {
    const [byStatus, donors, ngos, volunteers, total] = await Promise.all([
      Food.aggregate([{ $group: { _id: "$status", count: { $sum: 1 } } }]),
      User.countDocuments({ role: "donor" }),
      User.countDocuments({ role: "ngo" }),
      User.countDocuments({ role: "volunteer" }),
      Food.countDocuments()
    ]);

    const status = { pending: 0, accepted: 0, completed: 0 };
    byStatus.forEach((s) => {
      if (Object.prototype.hasOwnProperty.call(status, s._id)) status[s._id] = s.count;
    });

    res.json({
      success: true,
      data: { total, status, users: { donor: donors, ngo: ngos, volunteer: volunteers } }
    });
  } catch (err) {
    next(err);
  }
};

// Assign a volunteer to an accepted donation (NGO or admin only)
exports.assignVolunteer = async (req, res, next) => {
  try {
    const { volunteerId } = req.body;

    const volunteer = await User.findById(volunteerId);
    if (!volunteer || volunteer.role !== "volunteer") {
      return res.status(400).json({ success: false, message: "Invalid volunteer" });
    }

    const food = await Food.findById(req.params.id);
    if (!food) {
      return res.status(404).json({ success: false, message: "Food not found" });
    }

    if (food.status !== "accepted") {
      return res.status(400).json({ success: false, message: "Can only assign volunteers to accepted donations" });
    }

    // Only the NGO that accepted it or an admin can assign
    if (
      req.user.role !== "admin" &&
      (!food.acceptedBy || String(food.acceptedBy) !== String(req.user.id))
    ) {
      return res.status(403).json({ success: false, message: "You cannot assign a volunteer to this donation" });
    }

    food.volunteer = volunteerId;
    const saved = await food.save();
    await saved.populate([POPULATE_DONOR, POPULATE_NGO, POPULATE_VOLUNTEER]);

    // Notify the assigned volunteer
    await notify({
      recipient: volunteerId,
      sender: req.user.id,
      type: "volunteer_assigned",
      title: "You've been assigned a pickup",
      message: `You've been assigned to deliver "${food.title}" (${food.quantity}) at ${food.location}.`,
      link: "/volunteer/pickups"
    });

    // Notify the donor
    if (saved.donor) {
      await notify({
        recipient: saved.donor._id,
        sender: req.user.id,
        type: "volunteer_assigned",
        title: "Volunteer assigned",
        message: `A volunteer (${volunteer.name}) has been assigned to deliver your donation "${food.title}".`,
        link: "/donor"
      });
    }

    // Notify the NGO that accepted this donation (skip if the assigner is the NGO itself)
    if (saved.acceptedBy && String(saved.acceptedBy._id) !== String(req.user.id)) {
      await notify({
        recipient: saved.acceptedBy._id,
        sender: req.user.id,
        type: "volunteer_assigned",
        title: "Volunteer assigned to your pickup",
        message: `A volunteer (${volunteer.name}) has been assigned to "${food.title}" (${food.quantity}).`,
        link: "/ngo/accepted"
      });
    }

    // Notify admins when an NGO assigns a volunteer (skip if the assigner is already an admin)
    if (req.user.role !== "admin") {
      const admins = await User.find({ role: "admin" }).select("_id");
      for (const admin of admins) {
        await notify({
          recipient: admin._id,
          sender: req.user.id,
          type: "volunteer_assigned",
          title: "Volunteer Assigned",
          message: `NGO ${saved.acceptedBy?.name || "a partner"} assigned volunteer ${volunteer.name} to donation "${food.title}".`,
          link: "/admin/foods",
          priority: "normal",
          category: "donation",
        });
      }
    }

    res.json({
      success: true,
      message: "Volunteer assigned",
      data: saved
    });
  } catch (err) {
    next(err);
  }
};

// Remove a volunteer from an accepted donation (NGO or admin only)
exports.unassignVolunteer = async (req, res, next) => {
  try {
    const food = await Food.findById(req.params.id);
    if (!food) {
      return res.status(404).json({ success: false, message: "Food not found" });
    }

    if (food.status !== "accepted") {
      return res.status(400).json({ success: false, message: "Can only unassign volunteers from accepted donations" });
    }

    if (!food.volunteer) {
      return res.status(400).json({ success: false, message: "No volunteer is assigned to this donation" });
    }

    // Only the NGO that accepted it or an admin can unassign
    if (
      req.user.role !== "admin" &&
      (!food.acceptedBy || String(food.acceptedBy) !== String(req.user.id))
    ) {
      return res.status(403).json({ success: false, message: "You cannot unassign the volunteer from this donation" });
    }

    const previousVolunteerId = food.volunteer;
    food.volunteer = null;
    const saved = await food.save();
    await saved.populate([POPULATE_DONOR, POPULATE_NGO, POPULATE_VOLUNTEER]);

    // Notify the previously assigned volunteer
    await notify({
      recipient: previousVolunteerId,
      sender: req.user.id,
      type: "volunteer_unassigned",
      title: "Removed from pickup",
      message: `You have been unassigned from "${food.title}" (${food.quantity}) at ${food.location}.`,
      link: "/volunteer/pickups"
    });

    res.json({
      success: true,
      message: "Volunteer unassigned",
      data: saved
    });
  } catch (err) {
    next(err);
  }
};

// Volunteer's assigned donations only (excludes self-accepted pickups)
// Query params: ?page= ?limit= ?sort= ?order= ?search=
exports.getAssignments = async (req, res, next) => {
  try {
    const { search } = req.query;
    const page  = Math.max(1, parseInt(req.query.page, 10)  || 1);
    const limit = Math.min(100, Math.max(1, parseInt(req.query.limit, 10) || 20));
    const sortField = VALID_SORT_FIELDS.includes(req.query.sort) ? req.query.sort : "createdAt";
    const sortOrder = req.query.order === "asc" ? 1 : -1;
    const skip = (page - 1) * limit;

    const filter = { volunteer: req.user.id };
    if (search && typeof search === "string" && search.trim()) {
      const regex = new RegExp(search.trim(), "i");
      filter.$or = [{ title: regex }, { location: regex }];
    }

    const [foods, total] = await Promise.all([
      Food.find(filter)
        .populate([POPULATE_DONOR, POPULATE_NGO, POPULATE_VOLUNTEER])
        .sort({ [sortField]: sortOrder })
        .skip(skip)
        .limit(limit),
      Food.countDocuments(filter),
    ]);

    res.json({
      success: true,
      data: foods,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
        hasNext: page * limit < total,
        hasPrev: page > 1,
      },
    });
  } catch (err) {
    next(err);
  }
};
