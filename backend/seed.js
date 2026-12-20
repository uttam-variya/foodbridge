// Seed script — creates demo users + sample food donations.
//
//   npm run seed
//
// NOTE: this wipes the existing "users" and "foods" collections and
// recreates them, so run it only on a development database.
require("dotenv").config();
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const User = require("./src/models/user.model");
const Food = require("./src/models/food.model");

const ACCOUNTS = [
  { name: "Admin User", email: "admin@foodbridge.com", password: "admin123", role: "admin", status: "active" },
  { name: "Rahul Sharma", email: "donor@foodbridge.com", password: "donor123", role: "donor", status: "active" },
  { name: "Annapurna Foundation", email: "ngo@foodbridge.com", password: "ngo123", role: "ngo", orgName: "Annapurna Foundation", status: "active" },
  { name: "Priya Patel", email: "priya@foodbridge.com", password: "donor123", role: "donor", status: "active" },
  // Pending NGO — used to demo the admin approval workflow.
  { name: "Rotary Club Pune", email: "rotary@foodbridge.com", password: "ngo123", role: "ngo", orgName: "Rotary Club Pune", status: "pending" },
  // Volunteer demo account — matches the login page's Volunteer quick sign-in.
  { name: "Sneha Kulkarni", email: "volunteer@foodbridge.com", password: "volunteer123", role: "volunteer", status: "active" }
];

async function seed() {
  if (!process.env.MONGO_URI) {
    console.error("❌ MONGO_URI is not set. Create backend/.env first.");
    process.exit(1);
  }

  await mongoose.connect(process.env.MONGO_URI);
  console.log("✅ MongoDB connected — clearing old data…");

  await Promise.all([User.deleteMany({}), Food.deleteMany({})]);

  const created = [];
  for (const acc of ACCOUNTS) {
    const hash = await bcrypt.hash(acc.password, 10);
    const user = await User.create({
      name: acc.name,
      email: acc.email,
      password: hash,
      role: acc.role,
      orgName: acc.orgName,
      status: acc.status || "active"
    });
    created.push(user);
  }

  const donor = created.find((u) => u.email === "donor@foodbridge.com");
  const donor2 = created.find((u) => u.email === "priya@foodbridge.com");
  const ngo = created.find((u) => u.email === "ngo@foodbridge.com"); // active NGO
  const volunteer = created.find((u) => u.email === "volunteer@foodbridge.com"); // active volunteer

  // Explicit timestamps put the volunteer's pickups on different days of the
  // current week, so the weekly schedule looks populated on first login.
  const daysAgo = (n) => new Date(Date.now() - n * 86400000);

  const foods = [
    { title: "Fresh vegetable curry (catering surplus)", quantity: "10 kg", location: "Pune, Kothrud", donor: donor._id, status: "pending" },
    { title: "Bread & bakery surplus", quantity: "40 loaves", location: "Pune, Baner", donor: donor._id, status: "pending" },
    { title: "Rice and dal meal boxes", quantity: "60 boxes", location: "Mumbai, Andheri", donor: donor2._id, status: "accepted", acceptedBy: ngo._id },
    { title: "Wedding catering surplus", quantity: "120 plates", location: "Pune, Koregaon Park", donor: donor2._id, status: "accepted", acceptedBy: ngo._id },
    { title: "Fresh fruit baskets", quantity: "25 kg", location: "Mumbai, Bandra", donor: donor._id, status: "completed", acceptedBy: ngo._id },
    { title: "Dry ration packets", quantity: "80 packets", location: "Nashik", donor: donor._id, status: "pending" },
    // Volunteer demo pickups — one in progress, two delivered, so the impact
    // banner (meals/distance/hours) and the weekly schedule have data on login.
    { title: "Evening meal boxes (catering surplus)", quantity: "45 boxes", location: "Pune, Baner", donor: donor2._id, status: "accepted", acceptedBy: volunteer._id },
    { title: "Sandwich platters", quantity: "30 platters", location: "Pune, Kothrud", donor: donor._id, status: "completed", acceptedBy: volunteer._id, createdAt: daysAgo(5), updatedAt: daysAgo(3) },
    { title: "Vegetable biryani packets", quantity: "80 packets", location: "Pune, Shivajinagar", donor: donor2._id, status: "completed", acceptedBy: volunteer._id, createdAt: daysAgo(3), updatedAt: daysAgo(1) }
  ];
  await Food.insertMany(foods);

  console.log("\n✅ Seed complete!");
  console.log("──────────────────────────────────────");
  console.log("Admin : admin@foodbridge.com  / admin123");
  console.log("Donor : donor@foodbridge.com  / donor123");
  console.log("NGO   : ngo@foodbridge.com    / ngo123  (active)");
  console.log("NGO   : rotary@foodbridge.com / ngo123  (pending — try approving in Admin → Approve NGOs)");
  console.log("Volunteer : volunteer@foodbridge.com / volunteer123  (has demo pickups)");
  console.log("──────────────────────────────────────");

  await mongoose.disconnect();
}

seed().catch((err) => {
  console.error(err);
  process.exit(1);
});
