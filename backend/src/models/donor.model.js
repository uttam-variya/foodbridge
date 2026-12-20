const mongoose = require("mongoose");

const donorSchema = new mongoose.Schema(
  {
    // Auto-generated ID like DNR-2026-0001
    donorId: {
      type: String,
      unique: true,
      required: true,
    },
    // Basic Information
    donorType: {
      type: String,
      enum: ["Individual", "Restaurant", "Hotel", "Cafe", "Company", "Organization"],
      required: [true, "Donor type is required"],
    },
    panGstNumber: {
      type: String,
      trim: true,
      default: null,
    },
    donorName: {
      type: String,
      required: [true, "Donor/Organization name is required"],
      trim: true,
    },
    contactPersonName: {
      type: String,
      required: [true, "Contact person name is required"],
      trim: true,
    },
    alternatePhone: {
      type: String,
      trim: true,
      default: null,
    },
    aadhaarNumber: {
      type: String,
      trim: true,
      default: null,
      validate: {
        validator: function (v) {
          if (!v) return true;
          return /^\d{12}$/.test(v);
        },
        message: "Aadhaar number must be exactly 12 digits",
      },
    },
    email: {
      type: String,
      required: [true, "Email is required"],
      lowercase: true,
      trim: true,
      match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, "Invalid email format"],
    },
    website: {
      type: String,
      trim: true,
      default: null,
    },
    donorCategory: {
      type: String,
      required: [true, "Donor category is required"],
      trim: true,
    },
    phone: {
      type: String,
      required: [true, "Phone number is required"],
      trim: true,
    },
    registrationDate: {
      type: Date,
      default: null,
    },
    status: {
      type: String,
      enum: ["Active", "Inactive"],
      default: "Active",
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

    // Reference to the user who registered this donor
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },
  },
  { timestamps: true }
);

// Pre-validate hook to auto-generate donorId (e.g. DNR-2026-0001)
donorSchema.pre("validate", async function () {
  if (this.donorId) return;
  const year = new Date().getFullYear();
  const regex = new RegExp("^DNR-" + year + "-\\d{4}$");
  const lastDonor = await mongoose
    .model("Donor")
    .findOne({ donorId: regex })
    .sort({ donorId: -1 })
    .lean();

  let seq = 1;
  if (lastDonor && lastDonor.donorId) {
    const lastNum = parseInt(lastDonor.donorId.split("-")[2], 10);
    seq = lastNum + 1;
  }
  this.donorId = "DNR-" + year + "-" + String(seq).padStart(4, "0");
});

module.exports = mongoose.model("Donor", donorSchema);
