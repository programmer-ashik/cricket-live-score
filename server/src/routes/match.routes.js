import express from "express";
import {
  createMatch,
  getAllMatches,
  getMatchById,
  updateMatchStatus,
  startMatch,
  pauseMatch,
  endMatch,
  switchInnings,
  addBall,
  undoLastBall,
  setSquad,
  setLivePlayers,
  getMatchScorecard,
  getMatchCommentary,
  conductToss,
} from "../controllers/match.controller.js";

const router = express.Router();

// Match CRUD Operations
router.post("/create", createMatch);
router.get("/", getAllMatches);
router.get("/:id/control", getMatchById);
router.get("/:id/scorecard", getMatchScorecard);
router.get("/:id/commentary", getMatchCommentary);

// Match Control Operations
router.post("/:id/start", startMatch);
router.post("/:id/pause", pauseMatch);
router.post("/:id/end", endMatch);
router.post("/:id/switch-innings", switchInnings);
router.patch("/:id/status", updateMatchStatus);

// Scoring Operations
router.post("/:matchId/ball", addBall);
router.post("/:matchId/undo", undoLastBall);

// Squad & Player Management
router.post("/:id/squad", setSquad);
router.post("/:matchId/live-players", setLivePlayers);
//conduct touch
router.patch("/conduct-toss/:matchId", conductToss);
export default router;
