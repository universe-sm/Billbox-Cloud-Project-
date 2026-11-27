const express = require("express");
const userRoutes = require("./routes/userroutes");
const billRoutes = require("./routes/billroutes");
const connectDB = require("./config/db");

const cors = require("cors");

const app = express();
const PORT = process.env.PORT || 5000;

// Connect MongoDB
connectDB();

// Middleware
app.use(cors());
app.use(express.json());

// Test route
app.get("/", (req, res) => {
  res.send("BillBox Backend is running!");
});
app.use("/users", userRoutes);
app.use("/bills", billRoutes);
app.use("/upload", require("./routes/upload"));
// Start server
app.listen(PORT, () => {
  console.log(`Server Listening at: http://localhost:${PORT}`);
});
