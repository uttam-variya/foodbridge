require("dotenv").config();
const app = require("./src/app");
const connectDB = require("./src/config/db");

// Fail fast with a clear message instead of crashing at runtime.
if (!process.env.MONGO_URI) {
  console.error("❌ MONGO_URI is not set. Create backend/.env with your MongoDB connection string.");
  process.exit(1);
}
if (!process.env.JWT_SECRET) {
  console.error("❌ JWT_SECRET is not set. Create backend/.env with a secret for signing tokens.");
  process.exit(1);
}

connectDB();

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`🚀 Server running on ${PORT}`));