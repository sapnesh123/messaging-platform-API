
import express from "express";
import cors from "cors";
import mongoose from "mongoose";
import routes from "./route.js";

const app = express();


app.use(cors());
app.use(express.json());

// API Routes
app.use("/api/v1", routes);

// Root API
app.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Messaging Platform API is running",
  });
});

// Health API
app.get("/health", (req, res) => {
  const isDatabaseConnected =
    mongoose.connection.readyState === 1;

  return res.status(isDatabaseConnected ? 200 : 503).json({
    success: isDatabaseConnected,
    message: isDatabaseConnected
      ? "Service is healthy"
      : "Database connection unavailable",
    database: isDatabaseConnected
      ? "Connected"
      : "Disconnected",
  });
});

export default app;
