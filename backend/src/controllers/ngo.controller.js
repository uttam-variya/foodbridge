const Ngo = require("../models/ngo.model");
const User = require("../models/user.model");
const { notify } = require("../utils/notify");

// Create a new NGO registration (called after auth.register by the frontend)
exports.createNgo = async (req, res, next) => {
  try {
    const {
      ngoName,
      ngoType,
      registrationNumber,
      contactPersonName,
      phone,
      alternatePhone,
      email,
      website,
      focusArea,
      yearEstablished,
      totalBeneficiaries,
      status,
      addressLine1,
      addressLine2,
      areaLocality,
      city,
      state,
      pincode,
    } = req.body;

    const ngo = new Ngo({
      ngoName: String(ngoName).trim(),
      ngoType,
      registrationNumber: registrationNumber || null,
      contactPersonName: String(contactPersonName).trim(),
      phone: String(phone).trim(),
      alternatePhone: alternatePhone || null,
      email: String(email).trim().toLowerCase(),
      website: website || null,
      focusArea,
      yearEstablished: yearEstablished || null,
      totalBeneficiaries: totalBeneficiaries || null,
      status: status || "Pending",
      addressLine1: String(addressLine1).trim(),
      addressLine2: addressLine2 || null,
      areaLocality: String(areaLocality).trim(),
      city: String(city).trim(),
      state: String(state).trim(),
      pincode: String(pincode).trim(),
      createdBy: req.user?.id,
    });

    await ngo.save();

    // Notify all admin users about the new NGO registration
    const admins = await User.find({ role: "admin" }).select("_id");

    for (const admin of admins) {
      await notify({
        recipient: admin._id,
        sender: req.user?.id || null,
        type: "ngo_registered",
        title: "New NGO Registration",
        message: `A new NGO "${ngo.ngoName}" (${ngo.ngoType}) has registered and is pending approval. Contact: ${ngo.contactPersonName}, ${ngo.email}.`,
        link: "/admin/ngos",
        priority: "high",
        category: "account",
      });
    }

    res.status(201).json({
      success: true,
      message: "NGO registered successfully. Awaiting admin approval.",
      data: ngo,
    });
  } catch (err) {
    next(err);
  }
};

// List all NGOs (admin only)
exports.listNgos = async (req, res, next) => {
  try {
    const ngos = await Ngo.find()
      .populate("createdBy", "name email")
      .sort({ createdAt: -1 });

    res.json({ success: true, data: ngos });
  } catch (err) {
    next(err);
  }
};

// Get a single NGO by ID
exports.getNgo = async (req, res, next) => {
  try {
    const ngo = await Ngo.findById(req.params.id).populate(
      "createdBy",
      "name email"
    );

    if (!ngo) {
      return res.status(404).json({ success: false, message: "NGO not found" });
    }

    res.json({ success: true, data: ngo });
  } catch (err) {
    next(err);
  }
};

// Update an NGO (admin only)
exports.updateNgo = async (req, res, next) => {
  try {
    const ngo = await Ngo.findById(req.params.id);

    if (!ngo) {
      return res.status(404).json({ success: false, message: "NGO not found" });
    }

    const allowedFields = [
      "ngoName",
      "ngoType",
      "registrationNumber",
      "contactPersonName",
      "phone",
      "alternatePhone",
      "email",
      "website",
      "focusArea",
      "yearEstablished",
      "totalBeneficiaries",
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
        ngo[field] = req.body[field];
      }
    });

    await ngo.save();

    res.json({
      success: true,
      message: "NGO updated successfully",
      data: ngo,
    });
  } catch (err) {
    next(err);
  }
};

// Delete an NGO (admin only)
exports.deleteNgo = async (req, res, next) => {
  try {
    const ngo = await Ngo.findByIdAndDelete(req.params.id);

    if (!ngo) {
      return res.status(404).json({ success: false, message: "NGO not found" });
    }

    res.json({ success: true, message: "NGO deleted successfully" });
  } catch (err) {
    next(err);
  }
};
