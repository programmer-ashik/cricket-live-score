import Match from "../models/match.model.js";
import engine from "./cricketEngine.service.js";

class ScoreService {
  async addBall(matchId, payload, io) {
    const match = await Match.findById(matchId);

    engine.addBall(match, payload);

    await match.save();

    // ======================
    // 🔥 OBS LIVE UPDATE
    // ======================
    io.to(matchId).emit("match:update", {
      score: match.score,
      striker: match.striker,
      nonStriker: match.nonStriker,
      bowler: match.bowler,
      currentOver: match.currentOver,
      lastBall: match.balls.at(-1),
    });

    // ======================
    // EVENT SYSTEM FOR OBS
    // ======================
    if (payload.isWicket) {
      io.emit("overlay:event", {
        type: "WICKET",
      });
    }

    if (payload.runs === 4) {
      io.emit("overlay:event", {
        type: "FOUR",
      });
    }

    if (payload.runs === 6) {
      io.emit("overlay:event", {
        type: "SIX",
      });
    }

    return match;
  }

  async undoBall(matchId, io) {
    const match = await Match.findById(matchId);

    match.balls.pop();

    await match.save();

    io.to(matchId).emit("match:update", match);

    return match;
  }
}

export default new ScoreService();
