const mongoose = require("mongoose");

const ngoSchema = new mongoose.Schema(
  {
    // Auto-generated ID like NGO-2026-0001
    ngoId: {
      type: String,
      unique: true,
      required: true,
    },
    // Organization Details
    ngoName: {
      type: String,
      required: [true, "NGO name is required"],
      trim: true,
    },
    ngoType: {
      type: String,
      enum: [
        "Charitable Trust",
        "Society",
        "Section 8 Company",
        "Religious Organization",
        "Community Group",
        "Self-Help Group",
        "Other",
      ],
      required: [true, "NGO type is required"],
    },
    registrationNumber: {
      type: String,
      trim: true,
      default: null,
    },
    contactPersonName: {
      type: String,
      required: [true, "Contact person name is required"],
      trim: true,
    },
    phone: {
      type: String,
      required: [true, "Phone number is required"],
      trim: true,
    },
    alternatePhone: {
      type: String,
      trim: true,
      default: null,
    },
    email: {
      type: String,
      required: [true, "Email is required"],
      lowercase: true,
      trim: true,
    },
    website: {
      type: String,
      trim: true,
      default: null,
    },
    focusArea: {
      type: String,
      enum: [
        "Food Security",
        "Education",
        "Healthcare",
        "Child Welfare",
        "Women Empowerment",
        "Elderly Care",
        "Disaster Relief",
        "Environment",
        "Poverty Alleviation",
        "Other",
      ],
      required: [true, "Focus area is required"],
    },
    yearEstablished: {
      type: String,
      default: null,
    },
    totalBeneficiaries: {
      type: String,
      default: null,
    },
    // Approval status
    status: {
      type: String,
      enum: ["Pending", "Active", "Rejected"],
      default: "Pending",
    },

    // Address Information
    addressLine1: {
      type: String,
      required: [true, "Address line 1 is required"],
      trim: true,
    },
    addressLine2: {
      type: String,
      trim: true,
      default: null,
    },
    areaLocality: {
      type: String,
      required: [true, "Area/Locality is required"],
      trim: true,
    },
    city: {
      type: String,
      required: [true, "City is required"],
      trim: true,
    },
    state: {
      type: String,
      required: [true, "State is required"],
      trim: true,
    },
    pincode: {
      type: String,
      required: [true, "Pincode is required"],
      validate: {
        validator: function (v) {
          return /^\d{6}$/.test(v);
        },
        message: "Pincode must be exactly 6 digits",
      },
    },

    // Reference to the user who registered this NGO
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },
  },
  { timestamps: true }
);

// Pre-validate hook to auto-generate ngoId (e.g. NGO-2026-0001)
ngoSchema.pre("validate", async function () {
  if (this.ngoId) return;
  const year = new Date().getFullYear();
  const regex = new RegExp("^NGO-" + year + "-\\d{4}$");
  const lastNgo = await mongoose
    .model("Ngo")
    .findOne({ ngoId: regex })
    .sort({ ngoId: -1 })
    .lean();

  let seq = 1;
  if (lastNgo && lastNgo.ngoId) {
    const lastNum = parseInt(lastNgo.ngoId.split("-")[2], 10);
    seq = lastNum + 1;
  }
  this.ngoId = "NGO-" + year + "-" + String(seq).padStart(4, "0");
});

module.exports = mongoose.model("Ngo", ngoSchema);
