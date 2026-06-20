const mongoose = require("mongoose");

const ballSchema = new mongoose.Schema(
  {
    matchId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Match",
    },

    inningsId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Innings",
    },

    over: Number,
    ball: Number,

    batsman: String,
    bowler: String,

    runs: {
      type: Number,
      default: 0,
    },

    isExtra: {
      type: Boolean,
      default: false,
    },

    extraType: {
      type: String,
      enum: ["wide", "noBall", "bye", "legBye", null],
      default: null,
    },

    extraRuns: {
      type: Number,
      default: 0,
    },

    wicket: {
      type: Boolean,
      default: false,
    },

    wicketType: {
      type: String,
      default: null,
    },

    commentary: String,
  },
  {
    timestamps: true,
  },
);

module.exports = mongoose.model("Ball", ballSchema);
