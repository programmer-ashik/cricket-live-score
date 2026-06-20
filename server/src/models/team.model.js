// models/Team.model.js
import mongoose from "mongoose";

const TeamSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },

    shortName: {
      type: String,
      required: true,
      trim: true,
      maxlength: 5, // e.g. DHA, CTG
    },

    logo: {
      type: String,
      default: "",
    },

    coach: {
      type: String,
      default: "",
    },

    captain: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Player",
      default: null,
    },

    players: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Player",
      },
    ],

    // 📊 TEAM STATS (GLOBAL)
    stats: {
      matchesPlayed: { type: Number, default: 0 },
      wins: { type: Number, default: 0 },
      losses: { type: Number, default: 0 },
      noResult: { type: Number, default: 0 },
      points: { type: Number, default: 0 },
      nrr: { type: Number, default: 0 },
    },

    // 🧠 LIVE MATCH STATE
    liveState: {
      runs: { type: Number, default: 0 },
      wickets: { type: Number, default: 0 },
      overs: { type: String, default: "0.0" },
      currentRunRate: { type: Number, default: 0 },
    },
  },
  { timestamps: true },
);

// ✅ সঠিকভাবে model export করুন
const Team = mongoose.models.Team || mongoose.model("Team", TeamSchema);

export default Team;
