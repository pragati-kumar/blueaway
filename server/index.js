// index.js (server entry point)
import dotenv from "dotenv";
dotenv.config();

import express from "express";
import mongoose from "mongoose";
import cors from "cors";
import userContentRoutes from "./routes/userContent.js";

const app = express();

// Enable CORS so frontend on 5173 can call backend on 5000
app.use(
  cors({
    origin: "http://localhost:5173", // frontend origin
    credentials: true,
  })
);

// Parse JSON body
app.use(express.json());

// MongoDB connection string from .env
const uri = process.env.MONGO_URI;

mongoose
  .connect(uri, {
    useNewUrlParser: true,
    useUnifiedTopology: true,
  })
  .then(() => console.log("MongoDB connected"))
  .catch((err) => console.error("MongoDB connection error:", err));

// Prefix all routes with /api/content
app.use("/api/content", userContentRoutes);

// Backend server port (frontend is on 5173, backend separate)
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
