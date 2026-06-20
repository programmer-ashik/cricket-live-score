import express from "express";

import {
  createTeam,
  getTeams,
  getTeamById,
  addPlayerToTeam,
  removePlayerFromTeam,
  assignCaptain,
  deleteTeam,
  updateTeam,
} from "../controllers/team.controller.js";

const router = express.Router();

router.post("/create", createTeam);

router.get("/", getTeams);

router.get("/:id", getTeamById);

router.post("/add-player", addPlayerToTeam);

router.post("/remove-player", removePlayerFromTeam);
router.put("/update/:teamId", updateTeam);
router.post("/:teamId/captain/:playerId", assignCaptain);
router.delete("/delete/:teamId", deleteTeam);

export default router;
