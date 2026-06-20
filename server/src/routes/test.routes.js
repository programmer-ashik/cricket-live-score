import express from "express";
import mongoose from "mongoose";

const router = express.Router();

router.get("/db-status", (req, res) => {
  const state = mongoose.connection.readyState;
  const states = {
    0: "disconnected",
    1: "connected",
    2: "connecting",
    3: "disconnecting",
  };
  
  res.json({
    status: states[state],
    readyState: state,
    host: mongoose.connection.host,
    name: mongoose.connection.name,
  });
});

export default router;