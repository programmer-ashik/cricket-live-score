import express from "express";
import bcrypt from "bcryptjs";
import User from "../models/user.model.js";
import { generateToken, verifyToken } from "../utils/jwt.js";
import asyncHandler from "../utils/asyncHandler.js";
import ApiError from "../utils/ApiError.js";
import ApiResponse from "../utils/ApiResponse.js";
import { auth } from "../middlewares/auth.middleware.js";

const router = express.Router();

// REGISTER
router.post(
  "/register",
  asyncHandler(async (req, res) => {
    const { name, email, password, role } = req.body;

    // Validation
    if (!name || name.trim().length === 0) {
      throw new ApiError(400, "Name is required");
    }
    if (!email || !email.includes("@")) {
      throw new ApiError(400, "Valid email is required");
    }
    if (!password || password.length < 6) {
      throw new ApiError(400, "Password must be at least 6 characters");
    }

    // Check if user already exists
    const existing = await User.findOne({ email });
    if (existing) {
      throw new ApiError(400, "Email already registered");
    }

    const hashed = await bcrypt.hash(password, 10);
    const user = await User.create({
      name: name.trim(),
      email: email.toLowerCase(),
      password: hashed,
      role: role || "USER",
    });

    const token = generateToken(user);

    return res.status(201).json(
      new ApiResponse(
        201,
        {
          user: {
            id: user._id,
            name: user.name,
            email: user.email,
            role: user.role,
          },
          token,
        },
        "User registered successfully",
      ),
    );
  }),
);

// LOGIN
router.post(
  "/login",
  asyncHandler(async (req, res) => {
    const { email, password } = req.body;

    // Validation
    if (!email || !password) {
      throw new ApiError(400, "Email and password are required");
    }

    const user = await User.findOne({ email: email.toLowerCase() });

    if (!user) {
      throw new ApiError(401, "Invalid credentials");
    }

    const match = await bcrypt.compare(password, user.password);

    if (!match) {
      throw new ApiError(401, "Invalid credentials");
    }

    const token = generateToken(user);

    return res.json(
      new ApiResponse(
        200,
        {
          user: {
            id: user._id,
            name: user.name,
            email: user.email,
            role: user.role,
          },
          token,
        },
        "Login successful",
      ),
    );
  }),
);

// REFRESH TOKEN
router.post(
  "/refresh-token",
  auth,
  asyncHandler(async (req, res) => {
    const user = await User.findById(req.user.id);

    if (!user) {
      throw new ApiError(401, "User not found");
    }

    const token = generateToken(user);

    return res.json(
      new ApiResponse(200, { token }, "Token refreshed successfully"),
    );
  }),
);

// GET CURRENT USER
router.get(
  "/me",
  auth,
  asyncHandler(async (req, res) => {
    const user = await User.findById(req.user.id).select("-password");

    if (!user) {
      throw new ApiError(401, "User not found");
    }

    return res.json(new ApiResponse(200, user, "User fetched successfully"));
  }),
);

export default router;
