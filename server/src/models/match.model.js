import mongoose from "mongoose";

const MatchSchema = new mongoose.Schema(
  {
    tournamentName: { type: String, required: true },
    venue: { type: String, default: "M Rahman Sports Ground" },
    date: { type: Date, default: Date.now },
    teamA: {
      _id: { type: mongoose.Schema.Types.ObjectId, ref: "Team" },
      name: { type: String, required: true },
      logo: { type: String, default: "" },
    },
    teamB: {
      _id: { type: mongoose.Schema.Types.ObjectId, ref: "Team" },
      name: { type: String, required: true },
      logo: { type: String, default: "" },
    },

    squad: {
      teamA: [{ type: mongoose.Schema.Types.ObjectId, ref: "Player" }],
      teamB: [{ type: mongoose.Schema.Types.ObjectId, ref: "Player" }],
    },

    status: {
      type: String,
      enum: ["UPCOMING", "LIVE", "PAUSED", "COMPLETED"],
      default: "UPCOMING",
    },

    totalOvers: { type: Number, default: 20 },
    // batting stats
    battingStats: [
      {
        player: { type: mongoose.Schema.Types.ObjectId, ref: "Player" },
        runs: { type: Number, default: 0 },
        balls: { type: Number, default: 0 },
        fours: { type: Number, default: 0 },
        sixes: { type: Number, default: 0 },
        strikeRate: { type: Number, default: 0 },
        isOut: { type: Boolean, default: false },
        isOnStrike: { type: Boolean, default: false }, // ✅ যোগ করুন
        dismissalType: String,
      },
    ],
    // bolling stats
    bowlingStats: [
      {
        player: { type: mongoose.Schema.Types.ObjectId, ref: "Player" },
        overs: { type: Number, default: 0 },
        maidens: { type: Number, default: 0 },
        runsGiven: { type: Number, default: 0 },
        wickets: { type: Number, default: 0 },
        economy: { type: Number, default: 0 },
        dots: { type: Number, default: 0 },
        wides: { type: Number, default: 0 },
        noBalls: { type: Number, default: 0 },
      },
    ],
    score: {
      runs: { type: Number, default: 0 },
      wickets: { type: Number, default: 0 },
      overs: { type: String, default: "0.0" },
      extras: {
        wides: { type: Number, default: 0 },
        noBalls: { type: Number, default: 0 },
        byes: { type: Number, default: 0 },
      },
    },

    striker: { type: mongoose.Schema.Types.ObjectId, ref: "Player" },
    nonStriker: { type: mongoose.Schema.Types.ObjectId, ref: "Player" },
    bowler: { type: mongoose.Schema.Types.ObjectId, ref: "Player" },

    currentOver: [
      {
        ball: Number,
        runs: Number,
        isWicket: Boolean,
        extraType: String,
        striker: { type: mongoose.Schema.Types.ObjectId, ref: "Player" },
        bowler: { type: mongoose.Schema.Types.ObjectId, ref: "Player" },
        timestamp: Date,
      },
    ],

    balls: [
      {
        over: Number,
        ball: Number,
        runs: Number,
        isWicket: Boolean,
        extraType: String,
        striker: { type: mongoose.Schema.Types.ObjectId, ref: "Player" },
        bowler: { type: mongoose.Schema.Types.ObjectId, ref: "Player" },
        timestamp: Date,
      },
    ],

    toss: {
      winner: String,
      decision: { type: String, enum: ["BAT", "BOWL"] },
    },
    innings: {
      current: { type: Number, default: 1 },
      max: { type: Number, default: 2 },
      target: { type: Number, default: 0 },
    },

    liveState: {
      event: String,
      message: String,
      active: { type: Boolean, default: false },
    },
  },
  { timestamps: true },
);

const Match = mongoose.models.Match || mongoose.model("Match", MatchSchema);
export default Match;
