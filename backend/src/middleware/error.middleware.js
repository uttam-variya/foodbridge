module.exports = (err, req, res, next) => {
  console.error(err);

  // MongoDB duplicate key (e.g. unique email) -> 400
  if (err && err.code === 11000) {
    const field = Object.keys(err.keyValue || {})[0] || "field";
    return res.status(400).json({
      success: false,
      message: `${field} already exists`
    });
  }

  // Mongoose validation error -> 400
  if (err.name === "ValidationError") {
    const message = Object.values(err.errors)
      .map((e) => e.message)
      .join(", ");
    return res.status(400).json({ success: false, message });
  }

  // Mongoose cast error (invalid ObjectId, etc.) -> 400
  if (err.name === "CastError") {
    return res.status(400).json({
      success: false,
      message: "Invalid request data"
    });
  }

  res.status(500).json({
    success: false,
    message: "Server Error"
  });
};