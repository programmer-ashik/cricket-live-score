import express from "express";
import {
  createPlayer,
  getPlayers,
  deletePlayer,
} from "../controllers/player.controller.js";

const router = express.Router();

router.post("/create", createPlayer);

router.get("/", getPlayers);

// router.get("/team/:teamId", getPlayersByTeam);

router.delete("/:id", deletePlayer);

export default router;
