import mongoose from "mongoose";
import { BATTING_STYLES, BOWLING_STYLES } from "../utils/constants.js";

const PlayerSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },

    role: {
      type: String,
      enum: ["BATSMAN", "BOWLER", "ALLROUNDER", "WICKETKEEPER"],
      default: "BATSMAN",
    },

    team: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Team",
      required: true,
    },

    jerseyNumber: {
      type: Number,
      default: null,
    },

    battingStyle: {
      type: String,
      enum: BATTING_STYLES,
      default: "Right-handed",
    },

    bowlingStyle: {
      type: String,
      enum: BOWLING_STYLES,
      default: "NONE",
    },

    // 🔥 CAREER STATS (GLOBAL)
    careerStats: {
      matches: { type: Number, default: 0 },
      innings: { type: Number, default: 0 },
      runs: { type: Number, default: 0 },
      wickets: { type: Number, default: 0 },
      fours: { type: Number, default: 0 },
      sixes: { type: Number, default: 0 },
    },

    // 🔥 LIVE MATCH STATE (IMPORTANT FOR OBS)
    liveState: {
      isOnField: { type: Boolean, default: false },
      isStriker: { type: Boolean, default: false },
      isNonStriker: { type: Boolean, default: false },
      isBowler: { type: Boolean, default: false },
    },

    avatar: {
      type: String,
      default: "",
    },
  },
  { timestamps: true },
);

const Player = mongoose.models.Player || mongoose.model("Player", PlayerSchema);

export default Player;
