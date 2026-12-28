require("dotenv").config();
const express = require("express");
const cors = require("cors");
const { connectDB } = require("./config/db");
const tutorialRoutes = require("./routes/tutorialRoutes");
const authRoutes = require("./routes/authRoutes");
const { notFound, errorHandler } = require("./middleware/errorMiddleware");
const { requestLogger } = require("./middleware/loggerMiddleware");


const app = express();
app.set("etag", false);
const PORT = process.env.PORT || 8000;


app.use("/api", (req, res, next) => {
  res.set("Cache-Control", "no-store");
  next();
});


app.use(express.json());

app.use(
  cors({
    origin: ["http://127.0.0.1:5500", "http://localhost:5500"],
    credentials: true,
  })
);
app.use(express.json());
app.use(requestLogger);

app.get("/favicon.ico", (req, res) => res.status(204).end());
// Routes
app.use("/api/tutorials", tutorialRoutes);

app.use("/api/auth", authRoutes);

app.get("/", (req, res) => {
  res.json({ message: "CodeDuckie API is running" });
});

app.use(notFound);
app.use(errorHandler);

connectDB(process.env.MONGO_URI)
  .then(() => {
    console.log("MongoDB connected");
    app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));
  })
  .catch((err) => {
    console.error("MongoDB connection error:", err.message);
  });

connectDB(process.env.MONGO_URI)
  .then(() => {
    console.log("MongoDB connected");
    app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));
  })
  .catch((err) => {
    console.error("MongoDB connection error:", err.message);
  });