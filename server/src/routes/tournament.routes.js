import express from "express";
import {
  createTournament,
  getTournaments,
  getTournament,
  updateTournament,
  deleteTournament,
  addTeamToTournament,
  removeTeamFromTournament,
  addMatchToTournament,
  getPointsTable,
} from "../controllers/tournament.controller.js";

const router = express.Router();

// Tournament CRUD
router.post("/", createTournament);
router.get("/", getTournaments);
router.get("/:id", getTournament);
router.put("/:id", updateTournament);
router.delete("/:id", deleteTournament);

// Tournament Teams
router.post("/:id/teams", addTeamToTournament);
router.delete("/:id/teams/:teamId", removeTeamFromTournament);

// Tournament Matches
router.post("/:id/matches", addMatchToTournament);

// Tournament Statistics
router.get("/:id/points-table", getPointsTable);

export default router;
