/**
 * Request-body validation middleware.
 *
 * Each validator is a function: (body) => string | null
 *   - returns null when valid
 *   - returns an error message string when invalid
 *
 * Usage:
 *   router.post("/register", validate(registerRules), register);
 */

const VALID_ROLES  = ["donor", "ngo", "volunteer"];
const ALL_ROLES = ["donor", "ngo", "volunteer", "admin"];
const VALID_USER_STATUSES = ["active", "pending", "rejected"];
const VALID_NGO_APPROVAL_STATUSES = ["active", "rejected"];
const EMAIL_REGEX   = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const OBJECT_ID_RE  = /^[a-f\d]{24}$/i;
const VALID_FOOD_TYPES = ["Veg", "Non-Veg"];
const VALID_FOOD_STATUSES = ["pending", "accepted", "completed"];
const VALID_DONOR_TYPES = ["Individual", "Restaurant", "Hotel", "Cafe", "Company", "Organization"];
const VALID_DONOR_STATUSES = ["Active", "Inactive"];
const PINCODE_RE = /^\d{6}$/;
const AADHAAR_RE = /^\d{12}$/;
const PHONE_RE = /^\d{7,15}$/;
const VALID_SORT_ORDERS = ["asc", "desc"];
const VALID_FOOD_SORT_FIELDS = ["createdAt", "title", "quantity", "location", "expiryDate", "status"];

// ── Reusable field validators ─────────────────────────────

function isNonEmptyString(value, label) {
  if (typeof value !== "string" || !value.trim()) {
    return `${label} is required`;
  }
  return null;
}

function isEmail(value) {
  if (!value) return "Email is required";
  const str = String(value).trim().toLowerCase();
  if (!EMAIL_REGEX.test(str)) return "Invalid email format";
  return null;
}

function isOptionalEmail(value) {
  // Only validate when provided
  if (value === undefined || value === null || value === "") return null;
  const str = String(value).trim().toLowerCase();
  if (!EMAIL_REGEX.test(str)) return "Invalid email format";
  return null;
}

function isOptionalString(value, label, maxLen) {
  if (value === undefined || value === null) return null;
  if (typeof value !== "string") return `${label} must be a string`;
  if (!value.trim()) return `${label} cannot be empty`;
  if (maxLen && value.trim().length > maxLen) return `${label} must not exceed ${maxLen} characters`;
  return null;
}

function isPassword(value) {
  if (!value) return "Password is required";
  if (typeof value !== "string") return "Password must be a string";
  if (value.trim().length < 6) return "Password must be at least 6 characters";
  if (value.length > 128) return "Password must not exceed 128 characters";
  return null;
}

function isRole(value) {
  if (!value) return null; // optional — defaults to "donor" in controller
  if (!VALID_ROLES.includes(value) && !ALL_ROLES.includes(value)) {
    return `Invalid role. Allowed values: ${VALID_ROLES.join(", ")}, admin`;
  }
  return null;
}

function isOrgName(value) {
  // Only required when role is "ngo"
  if (typeof value === "string" && value.trim().length > 200) {
    return "Organisation name must not exceed 200 characters";
  }
  return null;
}

function isOptionalDate(value, label) {
  if (value === undefined || value === null || value === "") return null;
  const d = new Date(value);
  if (isNaN(d.getTime())) return `${label} must be a valid date`;
  return null;
}

function isOptionalImageUrl(value) {
  if (value === undefined || value === null || value === "") return null;
  if (typeof value !== "string") return "Image must be a string (URL or base64 data URL)";
  if (value.length > 5_000_000) return "Image data too large (max 5 MB)";
  return null;
}

function isOptionalFoodType(value) {
  if (value === undefined || value === null || value === "") return null;
  if (!VALID_FOOD_TYPES.includes(value)) {
    return `Invalid food type. Allowed values: ${VALID_FOOD_TYPES.join(", ")}`;
  }
  return null;
}

function isObjectId(value, label) {
  if (!value) return `${label} is required`;
  if (typeof value !== "string" || !OBJECT_ID_RE.test(value)) {
    return `${label} must be a valid 24-character hex ID`;
  }
  return null;
}

function isOptionalFoodStatus(value) {
  if (value === undefined || value === null || value === "") return null;
  if (!VALID_FOOD_STATUSES.includes(value)) {
    return `Invalid status. Allowed values: ${VALID_FOOD_STATUSES.join(", ")}`;
  }
  return null;
}

function isEnum(value, allowed, label) {
  if (!value) return `${label} is required`;
  if (!allowed.includes(value)) {
    return `${label} must be one of: ${allowed.join(", ")}`;
  }
  return null;
}

function isOptionalEnum(value, allowed, label) {
  if (value === undefined || value === null || value === "") return null;
  if (!allowed.includes(value)) {
    return `${label} must be one of: ${allowed.join(", ")}`;
  }
  return null;
}

function stripPhone(str) {
  // Remove everything except digits so +91 98765 43210 -> 919876543210
  return String(str).replace(/\D/g, "");
}

function isPhone(value, label) {
  if (!value) return `${label} is required`;
  const digits = stripPhone(value);
  if (!PHONE_RE.test(digits)) return `${label} must be 7-15 digits (spaces, dashes, and +country code are OK)`;
  return null;
}

function isOptionalPhone(value, label) {
  if (value === undefined || value === null || value === "") return null;
  const digits = stripPhone(value);
  if (!PHONE_RE.test(digits)) return `${label} must be 7-15 digits (spaces, dashes, and +country code are OK)`;
  return null;
}

function isPincode(value) {
  if (!value) return "Pincode is required";
  if (!PINCODE_RE.test(String(value).trim())) return "Pincode must be exactly 6 digits";
  return null;
}

function isOptionalPincode(value) {
  if (value === undefined || value === null || value === "") return null;
  if (!PINCODE_RE.test(String(value).trim())) return "Pincode must be exactly 6 digits";
  return null;
}

function isOptionalAadhaar(value) {
  if (value === undefined || value === null || value === "") return null;
  if (!AADHAAR_RE.test(String(value).trim())) return "Aadhaar number must be exactly 12 digits";
  return null;
}

function isRequiredDate(value, label) {
  if (!value) return `${label} is required`;
  const d = new Date(value);
  if (isNaN(d.getTime())) return `${label} must be a valid date`;
  return null;
}

// ── Composite rule sets ───────────────────────────────────

const registerRules = [
  (body) => isNonEmptyString(body.name, "Name"),
  (body) => isEmail(body.email),
  (body) => isPassword(body.password),
  (body) => isRole(body.role),
  (body) => {
    const role = typeof body.role === "string" ? body.role.trim().toLowerCase() : "";
    if (role === "ngo") {
      return isNonEmptyString(body.orgName, "Organisation name") || isOrgName(body.orgName);
    }
    if (role === "admin") {
      // orgName is optional for admin
      return isOrgName(body.orgName);
    }
    return isOrgName(body.orgName);
  },
];

const loginRules = [
  (body) => isEmail(body.email),
  (body) => isPassword(body.password),
];

// ── Food rule sets ──────────────────────────────────────

const addFoodRules = [
  (body) => isNonEmptyString(body.title, "Title"),
  (body) => isNonEmptyString(body.quantity, "Quantity"),
  (body) => isNonEmptyString(body.location, "Location"),
  (body) => isOptionalImageUrl(body.image),
  (body) => isOptionalDate(body.expiryDate, "Expiry date"),
  (body) => isOptionalDate(body.packagingDate, "Packaging date"),
  (body) => isOptionalFoodType(body.foodType),
];

const updateFoodRules = [
  (body) => {
    const fields = ["title", "quantity", "location", "image", "expiryDate", "packagingDate", "foodType"];
    const hasAny = fields.some((f) => body[f] !== undefined);
    if (!hasAny) return "At least one field (title, quantity, location, image, expiryDate, packagingDate, foodType) must be provided";
    return null;
  },
  (body) => isOptionalString(body.title, "Title", 200),
  (body) => isOptionalString(body.quantity, "Quantity", 100),
  (body) => isOptionalString(body.location, "Location", 300),
  (body) => isOptionalImageUrl(body.image),
  (body) => isOptionalDate(body.expiryDate, "Expiry date"),
  (body) => isOptionalDate(body.packagingDate, "Packaging date"),
  (body) => isOptionalFoodType(body.foodType),
];

const assignVolunteerRules = [
  (body) => isObjectId(body.volunteerId, "volunteerId"),
];

const foodListQueryRules = [
  (query) => isOptionalFoodStatus(query.status),
  (query) => {
    if (query.page === undefined || query.page === null || query.page === "") return null;
    const n = Number(query.page);
    if (!Number.isFinite(n) || n < 1 || !Number.isInteger(n)) return "page must be a positive integer";
    return null;
  },
  (query) => {
    if (query.limit === undefined || query.limit === null || query.limit === "") return null;
    const n = Number(query.limit);
    if (!Number.isFinite(n) || n < 1 || !Number.isInteger(n)) return "limit must be a positive integer";
    if (n > 100) return "limit must not exceed 100";
    return null;
  },
  (query) => {
    if (query.sort === undefined || query.sort === null || query.sort === "") return null;
    if (!VALID_FOOD_SORT_FIELDS.includes(query.sort)) {
      return `sort must be one of: ${VALID_FOOD_SORT_FIELDS.join(", ")}`;
    }
    return null;
  },
  (query) => {
    if (query.order === undefined || query.order === null || query.order === "") return null;
    if (!VALID_SORT_ORDERS.includes(query.order.toLowerCase())) {
      return "order must be 'asc' or 'desc'";
    }
    return null;
  },
  (query) => {
    if (query.search === undefined || query.search === null || query.search === "") return null;
    if (typeof query.search !== "string") return "search must be a string";
    if (query.search.trim().length > 200) return "search must not exceed 200 characters";
    return null;
  },
];

const updateProfileRules = [
  (body) => {
    const hasName    = body.name !== undefined && body.name !== null;
    const hasEmail   = body.email !== undefined && body.email !== null;
    const hasOrgName = body.orgName !== undefined;
    if (!hasName && !hasEmail && !hasOrgName) {
      return "At least one field (name, email, orgName) must be provided";
    }
    return null;
  },
  (body) => isOptionalString(body.name, "Name", 100),
  (body) => isOptionalEmail(body.email),
  (body) => isOptionalString(body.orgName, "Organisation name", 200),
];

// ── Middleware factory ────────────────────────────────────

/**
 * @param {Array<(body) => string|null>} rules
 * @returns Express middleware
 */
function validate(rules, source = "body") {
  return function validateMiddleware(req, res, next) {
    const data = source === "query" ? (req.query || {}) : (req.body || {});
    const errors = [];

    for (const rule of rules) {
      const err = rule(data);
      if (err) errors.push(err);
    }

    if (errors.length > 0) {
      return res.status(400).json({
        success: false,
        message: errors.length === 1 ? errors[0] : errors.join("; "),
      });
    }

    next();
  };
}

// ── Donor rule sets ─────────────────────────────────────

const createDonorRules = [
  (body) => isEnum(body.donorType, VALID_DONOR_TYPES, "Donor type"),
  (body) => isNonEmptyString(body.donorName, "Donor name"),
  (body) => isNonEmptyString(body.contactPersonName, "Contact person name"),
  (body) => isEmail(body.email),
  (body) => isNonEmptyString(body.donorCategory, "Donor category"),
  (body) => isPhone(body.phone, "Phone number"),
  (body) => isOptionalDate(body.registrationDate, "Registration date"),
  (body) => isNonEmptyString(body.addressLine1, "Address line 1"),
  (body) => isNonEmptyString(body.areaLocality, "Area/Locality"),
  (body) => isNonEmptyString(body.city, "City"),
  (body) => isNonEmptyString(body.state, "State"),
  (body) => isPincode(body.pincode),
  // Optional fields
  (body) => isOptionalString(body.panGstNumber, "PAN/GST number", 20),
  (body) => isOptionalPhone(body.alternatePhone, "Alternate phone"),
  (body) => isOptionalAadhaar(body.aadhaarNumber),
  (body) => isOptionalString(body.website, "Website", 200),
  (body) => isOptionalString(body.addressLine2, "Address line 2", 200),
  (body) => isOptionalEnum(body.status, VALID_DONOR_STATUSES, "Status"),
];

const updateDonorRules = [
  (body) => {
    const fields = [
      "donorType", "panGstNumber", "donorName", "contactPersonName",
      "alternatePhone", "aadhaarNumber", "email", "website",
      "donorCategory", "phone", "registrationDate", "status",
      "addressLine1", "addressLine2", "areaLocality", "city",
      "state", "pincode",
    ];
    const hasAny = fields.some((f) => body[f] !== undefined);
    if (!hasAny) return "At least one field must be provided";
    return null;
  },
  (body) => isOptionalEnum(body.donorType, VALID_DONOR_TYPES, "Donor type"),
  (body) => isOptionalString(body.donorName, "Donor name", 200),
  (body) => isOptionalString(body.contactPersonName, "Contact person name", 100),
  (body) => isOptionalEmail(body.email),
  (body) => isOptionalString(body.donorCategory, "Donor category", 100),
  (body) => isOptionalPhone(body.phone, "Phone number"),
  (body) => isOptionalDate(body.registrationDate, "Registration date"),
  (body) => isOptionalString(body.addressLine1, "Address line 1", 300),
  (body) => isOptionalString(body.areaLocality, "Area/Locality", 200),
  (body) => isOptionalString(body.city, "City", 100),
  (body) => isOptionalString(body.state, "State", 100),
  (body) => isOptionalPincode(body.pincode),
  (body) => isOptionalString(body.panGstNumber, "PAN/GST number", 20),
  (body) => isOptionalPhone(body.alternatePhone, "Alternate phone"),
  (body) => isOptionalAadhaar(body.aadhaarNumber),
  (body) => isOptionalString(body.website, "Website", 200),
  (body) => isOptionalString(body.addressLine2, "Address line 2", 200),
  (body) => isOptionalEnum(body.status, VALID_DONOR_STATUSES, "Status"),
];

// ── User management rule sets ──────────────────────────

const createUserRules = [
  (body) => isNonEmptyString(body.name, "Name"),
  (body) => isEmail(body.email),
  (body) => isPassword(body.password),
  (body) => isEnum(body.role, ALL_ROLES, "Role"),
  (body) => {
    const role = typeof body.role === "string" ? body.role.trim().toLowerCase() : "";
    if (role === "ngo") {
      return isNonEmptyString(body.orgName, "Organisation name") || isOrgName(body.orgName);
    }
    return isOrgName(body.orgName);
  },
];

const updateUserRules = [
  (body) => {
    const fields = ["name", "email", "role", "orgName", "status", "password"];
    const hasAny = fields.some((f) => body[f] !== undefined);
    if (!hasAny) return "At least one field (name, email, role, orgName, status, password) must be provided";
    return null;
  },
  (body) => isOptionalString(body.name, "Name", 100),
  (body) => isOptionalEmail(body.email),
  (body) => isOptionalEnum(body.role, ALL_ROLES, "Role"),
  (body) => isOptionalString(body.orgName, "Organisation name", 200),
  (body) => isOptionalEnum(body.status, VALID_USER_STATUSES, "Status"),
  (body) => {
    if (body.password === undefined || body.password === null || body.password === "") return null;
    if (typeof body.password !== "string") return "Password must be a string";
    if (body.password.trim().length > 0 && body.password.trim().length < 6) return "Password must be at least 6 characters";
    if (body.password.length > 128) return "Password must not exceed 128 characters";
    return null;
  },
];

const setUserStatusRules = [
  (body) => isEnum(body.status, VALID_NGO_APPROVAL_STATUSES, "Status"),
];

module.exports = {
  validate,
  registerRules,
  loginRules,
  updateProfileRules,
  addFoodRules,
  updateFoodRules,
  assignVolunteerRules,
  foodListQueryRules,
  createDonorRules,
  updateDonorRules,
  createUserRules,
  updateUserRules,
  setUserStatusRules,
};
