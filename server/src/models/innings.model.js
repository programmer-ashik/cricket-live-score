const mongoose = require("mongoose");

const inningsSchema = new mongoose.Schema(
  {
    matchId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Match",
    },

    inningsNumber: Number,

    battingTeam: String,
    bowlingTeam: String,

    totalRuns: {
      type: Number,
      default: 0,
    },

    wickets: {
      type: Number,
      default: 0,
    },

    totalBalls: {
      type: Number,
      default: 0,
    },

    extras: {
      wides: {
        type: Number,
        default: 0,
      },

      noBalls: {
        type: Number,
        default: 0,
      },

      byes: {
        type: Number,
        default: 0,
      },

      legByes: {
        type: Number,
        default: 0,
      },
    },

    striker: {
      name: String,
      runs: {
        type: Number,
        default: 0,
      },
      balls: {
        type: Number,
        default: 0,
      },
    },

    nonStriker: {
      name: String,
      runs: {
        type: Number,
        default: 0,
      },
      balls: {
        type: Number,
        default: 0,
      },
    },

    currentBowler: {
      name: String,

      runs: {
        type: Number,
        default: 0,
      },

      wickets: {
        type: Number,
        default: 0,
      },

      balls: {
        type: Number,
        default: 0,
      },
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("Innings", inningsSchema);