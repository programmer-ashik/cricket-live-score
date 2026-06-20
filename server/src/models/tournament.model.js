import mongoose from "mongoose";
const TournamentSchema = new mongoose.Schema(
  {
    name: String,

    format: {
      type: String,
      enum: ["GROUP", "KNOCKOUT", "LEAGUE", "T20", "ODI", "TEST"],
      default: "GROUP",
    },

    teams: [
      {
        name: String,
        logo: String,
        played: { type: Number, default: 0 },
        won: { type: Number, default: 0 },
        lost: { type: Number, default: 0 },
        points: { type: Number, default: 0 },
        nrr: { type: Number, default: 0 },
      },
    ],

    matches: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Match",
      },
    ],

    status: {
      type: String,
      enum: [
        "UPCOMING",
        "LIVE",
        "COMPLETED",
        "PAUSED",
        "CANCELED",
        "ABANDONED",
        "DELAYED",
        "ONGOING",
      ],
      default: "UPCOMING",
    },

    winner: String,
  },
  { timestamps: true },
);
export const Tournament = mongoose.model("Tournament", TournamentSchema);
