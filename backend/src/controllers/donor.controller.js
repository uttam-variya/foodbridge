const Donor = require("../models/donor.model");
const User = require("../models/user.model");
const { notify } = require("../utils/notify");

// Create a new donor registration  (validation handled by validate middleware)
exports.createDonor = async (req, res, next) => {
  try {
    const {
      donorType,
      panGstNumber,
      donorName,
      contactPersonName,
      alternatePhone,
      aadhaarNumber,
      email,
      website,
      donorCategory,
      phone,
      registrationDate,
      status,
      addressLine1,
      addressLine2,
      areaLocality,
      city,
      state,
      pincode,
    } = req.body;

    const donor = new Donor({
      donorType,
      panGstNumber: panGstNumber || null,
      donorName: String(donorName).trim(),
      contactPersonName: String(contactPersonName).trim(),
      alternatePhone: alternatePhone || null,
      aadhaarNumber: aadhaarNumber ? String(aadhaarNumber).trim() : null,
      email: String(email).trim().toLowerCase(),
      website: website || null,
      donorCategory: String(donorCategory).trim(),
      phone: String(phone).trim(),
      registrationDate: registrationDate ? new Date(registrationDate) : null,
      status: status || "Active",
      addressLine1: String(addressLine1).trim(),
      addressLine2: addressLine2 || null,
      areaLocality: String(areaLocality).trim(),
      city: String(city).trim(),
      state: String(state).trim(),
      pincode: String(pincode).trim(),
      createdBy: req.user?.id,
    });

    await donor.save();

    // Notify all admin users about the new donor registration
    const admins = await User.find({ role: "admin" }).select("_id");

    for (const admin of admins) {
      await notify({
        recipient: admin._id,
        sender: req.user?.id || null,
        type: "donor_registered",
        title: "New Donor Registration",
        message: `A new donor "${donor.donorName}" (${donor.donorType}) has registered. Contact: ${donor.contactPersonName}, ${donor.email}.`,
        link: "/admin/donors",
        priority: "high",
        category: "account",
      });
    }

    res.status(201).json({
      success: true,
      message: "Donor registered successfully",
      data: donor,
    });
  } catch (err) {
    next(err);
  }
};

// List all donors
exports.listDonors = async (req, res, next) => {
  try {
    const donors = await Donor.find()
      .populate("createdBy", "name email")
      .sort({ createdAt: -1 });

    res.json({ success: true, data: donors });
  } catch (err) {
    next(err);
  }
};

// Get a single donor by ID
exports.getDonor = async (req, res, next) => {
  try {
    const donor = await Donor.findById(req.params.id).populate(
      "createdBy",
      "name email"
    );

    if (!donor) {
      return res.status(404).json({ success: false, message: "Donor not found" });
    }

    res.json({ success: true, data: donor });
  } catch (err) {
    next(err);
  }
};

// Update a donor
exports.updateDonor = async (req, res, next) => {
  try {
    const donor = await Donor.findById(req.params.id);

    if (!donor) {
      return res.status(404).json({ success: false, message: "Donor not found" });
    }

    const allowedFields = [
      "donorType",
      "panGstNumber",
      "donorName",
      "contactPersonName",
      "alternatePhone",
      "aadhaarNumber",
      "email",
      "website",
      "donorCategory",
      "phone",
      "registrationDate",
      "status",
      "addressLine1",
      "addressLine2",
      "areaLocality",
      "city",
      "state",
      "pincode",
    ];

    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        donor[field] = req.body[field];
      }
    });

    await donor.save();

    res.json({
      success: true,
      message: "Donor updated successfully",
      data: donor,
    });
  } catch (err) {
    next(err);
  }
};

// Delete a donor
exports.deleteDonor = async (req, res, next) => {
  try {
    const donor = await Donor.findByIdAndDelete(req.params.id);

    if (!donor) {
      return res.status(404).json({ success: false, message: "Donor not found" });
    }

    res.json({ success: true, message: "Donor deleted successfully" });
  } catch (err) {
    next(err);
  }
};
