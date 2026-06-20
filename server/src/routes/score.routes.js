import express from "express";
import { addBall, undoBall } from "../controllers/score.controller.js";
import { auth } from "../middlewares/auth.middleware.js";
import { permit } from "../middlewares/role.middleware.js";

const router = express.Router();

router.post("/add-ball", auth, permit("ADMIN", "SCORER"), addBall);

router.post("/undo-ball", auth, permit("ADMIN"), undoBall);

export default router;
