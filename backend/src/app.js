const express = require("express");
const cors = require("cors");
const path = require("path");

const app = express();

app.use(cors());
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true }));

// Serve frontend files from /public
app.use(express.static(path.join(__dirname, "..", "public")));

// Sanitize all request bodies (escapes HTML entities to prevent XSS)
app.use(require("./middleware/sanitize.middleware"));

// Routes
app.get("/api/v1/health", (req, res) => res.json({ success: true, message: "OK" }));
app.use("/api/v1/auth", require("./routes/auth.routes"));
app.use("/api/v1/food", require("./routes/food.routes"));
app.use("/api/v1/users", require("./routes/user.routes"));
app.use("/api/v1/notifications", require("./routes/notification.routes"));
app.use("/api/v1/donors", require("./routes/donor.routes"));
app.use("/api/v1/ngos", require("./routes/ngo.routes"));

// 404 for unknown API routes
app.use((req, res) => {
  res.status(404).json({ success: false, message: "Route not found" });
});

// Error handler (always last)
app.use(require("./middleware/error.middleware"));

module.exports = app;