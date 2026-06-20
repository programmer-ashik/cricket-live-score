import mongoose from "mongoose";
import asyncHandler from "../utils/asyncHandler.js";
import ApiError from "../utils/ApiError.js";
import ApiResponse from "../utils/ApiResponse.js";
import Match from "../models/Match.model.js";
import Player from "../models/Player.model.js";
import Team from "../models/Team.model.js";
// helper function to get team ID by name

export const createMatch = asyncHandler(async (req, res) => {
  const { tournamentName, teamA, teamB, totalOvers, venue, date } = req.body; // ✅ Validation
  if (!tournamentName) throw new ApiError(400, "Tournament name is required");
  if (!teamA?.name) throw new ApiError(400, "Team A name is required");
  if (!teamB?.name) throw new ApiError(400, "Team B name is required");
  if (!totalOvers || totalOvers <= 0)
    throw new ApiError(400, "Valid total overs is required");
  if (teamA.name === teamB.name)
    throw new ApiError(400, "Teams cannot be the same");

  // ✅ Step 1: Find Team A by ID or Name
  let teamADoc = null;
  if (teamA._id) {
    // If _id is provided, find by ID
    teamADoc = await Team.findById(teamA._id).populate("players");
  } else {
    // Otherwise find by name
    teamADoc = await Team.findOne({ name: teamA.name }).populate("players");
  }

  // ✅ Step 2: Find Team B by ID or Name
  let teamBDoc = null;
  if (teamB._id) {
    teamBDoc = await Team.findById(teamB._id).populate("players");
  } else {
    teamBDoc = await Team.findOne({ name: teamB.name }).populate("players");
  }

  // ✅ Step 3: Validate teams exist
  if (!teamADoc) {
    throw new ApiError(404, `Team A (${teamA.name}) not found in database`);
  }
  if (!teamBDoc) {
    throw new ApiError(404, `Team B (${teamB.name}) not found in database`);
  }

  // ✅ Step 4: Validate team ID matches if provided
  if (teamA._id && teamADoc._id.toString() !== teamA._id) {
    throw new ApiError(
      400,
      `Team ID ${teamA._id} does not match team ${teamA.name}`,
    );
  }
  if (teamB._id && teamBDoc._id.toString() !== teamB._id) {
    throw new ApiError(
      400,
      `Team ID ${teamB._id} does not match team ${teamB.name}`,
    );
  }

  // ✅ Step 5: Create match with proper squad
  const match = await Match.create({
    tournamentName,
    teamA: {
      name: teamADoc.name,
      logo: teamADoc.logo || teamA.logo || "",
      _id: teamADoc._id, // Store the actual team ID
    },
    teamB: {
      name: teamBDoc.name,
      logo: teamBDoc.logo || teamB.logo || "",
      _id: teamBDoc._id, // Store the actual team ID
    },
    totalOvers,
    venue: venue || "TBD",
    date: date || new Date(),
    status: "UPCOMING",
    score: {
      runs: 0,
      wickets: 0,
      overs: "0.0",
      extras: { wides: 0, noBalls: 0, byes: 0, legByes: 0 },
    },
    innings: { current: 1, max: 2, target: 0 },
    balls: [],
    currentOver: [],
    toss: { winner: null, decision: null },
    striker: null,
    nonStriker: null,
    bowler: null,
    // ✅ Store the actual player objects in squad
    squad: {
      teamA: teamADoc.players.map((p) => p._id),
      teamB: teamBDoc.players.map((p) => p._id),
    },
    liveState: { event: null, message: null, active: false },
  });

  // ✅ Step 6: Return populated match data
  const populatedMatch = await Match.findById(match._id)
    .populate("squad.teamA", "name role jerseyNumber")
    .populate("squad.teamB", "name role jerseyNumber");

  return res
    .status(201)
    .json(new ApiResponse(201, populatedMatch, "Match created successfully"));
});

// ==================== UPDATE SQUAD ====================
export const updateSquad = asyncHandler(async (req, res) => {
  const { matchId } = req.params;
  const { teamAPlayers, teamBPlayers } = req.body;

  const match = await Match.findById(matchId);
  if (!match) throw new ApiError(404, "Match not found");

  if (teamAPlayers) {
    match.squad.teamA = teamAPlayers;
  }
  if (teamBPlayers) {
    match.squad.teamB = teamBPlayers;
  }

  await match.save();
  return res
    .status(200)
    .json(new ApiResponse(200, match, "Squad updated successfully"));
});

// ==================== CONDUCT TOSS ====================
export const conductToss = asyncHandler(async (req, res) => {
  const { matchId } = req.params;
  const { toss } = req.body;
  const { winner, decision } = toss;

  // ✅ Validation
  if (!winner) throw new ApiError(400, "Toss winner is required");
  if (!decision || !["BAT", "BOWL"].includes(decision.toUpperCase())) {
    throw new ApiError(400, "Valid decision (BAT/BOWL) is required");
  }

  // ✅ Normalize decision to uppercase
  const normalizedDecision = decision.toUpperCase();

  // ✅ Find match
  const match = await Match.findById(matchId);
  if (!match) throw new ApiError(404, "Match not found");

  // ✅ Check match status
  if (match.status !== "UPCOMING") {
    throw new ApiError(400, "Toss can only be conducted for upcoming matches");
  }

  console.log("Match found:", match._id);
  console.log("Team A:", match.teamA.name);
  console.log("Team B:", match.teamB.name);

  // ✅ Update match with toss info
  match.toss = {
    winner: winner,
    decision: normalizedDecision,
  };

  // ✅ Determine batting team based on toss decision
  let battingTeam = "";
  if (normalizedDecision === "BAT") {
    battingTeam = winner;
  } else {
    // Winner chose to BOWL, so opponent will BAT
    battingTeam =
      winner === match.teamA.name ? match.teamB.name : match.teamA.name;
  }

  console.log("Batting Team:", battingTeam);

  // ✅ Update match status
  match.status = "LIVE";
  match.liveState = {
    event: "TOSS_COMPLETE",
    message: `${winner} won the toss and chose to ${normalizedDecision === "BAT" ? "bat" : "bowl"} first`,
    active: true,
  };

  await match.save();

  // ✅ Find Team documents by NAME (more reliable than ID)
  const teamADoc = await Team.findOne({ name: match.teamA.name });
  const teamBDoc = await Team.findOne({ name: match.teamB.name });

  console.log("Team A Doc:", teamADoc?._id, teamADoc?.name);
  console.log("Team B Doc:", teamBDoc?._id, teamBDoc?.name);

  if (!teamADoc) {
    throw new ApiError(404, `Team ${match.teamA.name} not found in database`);
  }
  if (!teamBDoc) {
    throw new ApiError(404, `Team ${match.teamB.name} not found in database`);
  }

  // ✅ Determine team IDs for batting and bowling
  const battingTeamId =
    battingTeam === match.teamA.name ? teamADoc._id : teamBDoc._id;
  const bowlingTeamId =
    battingTeam === match.teamA.name ? teamBDoc._id : teamADoc._id;

  console.log("Batting Team ID:", battingTeamId);
  console.log("Bowling Team ID:", bowlingTeamId);

  // ✅ Get players for batting team
  const battingPlayers = await Player.find({
    $or: [{ team: battingTeamId }, { teamId: battingTeamId }],
  }).select("name role jerseyNumber battingStyle bowlingStyle");

  // ✅ Get players for bowling team
  const bowlingPlayers = await Player.find({
    $or: [{ team: bowlingTeamId }, { teamId: bowlingTeamId }],
  }).select("name role jerseyNumber battingStyle bowlingStyle");

  console.log("Batting Players Count:", battingPlayers.length);
  console.log("Bowling Players Count:", bowlingPlayers.length);

  // ✅ Populate match data for response
  const updatedMatch = await Match.findById(matchId)
    .populate("teamA._id", "name shortName logo")
    .populate("teamB._id", "name shortName logo");

  return res.status(200).json(
    new ApiResponse(
      200,
      {
        match: updatedMatch,
        battingPlayers,
        bowlingPlayers,
        toss: { winner, decision: normalizedDecision },
      },
      "Toss conducted successfully",
    ),
  );
});

// ==================== ADD BALL (with strike rotation) ====================
// ==================== HELPER FUNCTION ====================
async function getTeamIdByName(teamName) {
  const team = await Team.findOne({ name: teamName });
  return team?._id;
}

export const addBall = asyncHandler(async (req, res) => {
  const { matchId } = req.params;

  const {
    runs,
    isBoundary = false,
    isWicket = false,
    type = "normal",
    extraRuns = 0,
    dismissalType,
    wicketPlayerId,
    fielderId,
    striker,
    bowler,
    willRotateStrike,
  } = req.body;

  const match = await Match.findById(matchId);
  if (!match) throw new ApiError(404, "Match not found");
  if (match.status !== "LIVE") throw new ApiError(400, "Match is not live");

  // Get current players
  let currentStriker = striker || match.striker;
  let currentNonStriker = match.nonStriker;
  let currentBowler = bowler || match.bowler;
  if (!dismissalType === "Bowled" || !dismissalType === "LBW") {
    if (!currentStriker || !currentBowler) {
      throw new ApiError(400, "Striker and Bowler must be selected");
    }
  }

  // Convert to string for comparison
  const strikerId = currentStriker._id.toString();
  const bowlerId = currentBowler._id.toString();
  const nonStrikerId = currentNonStriker?.toString();
  console.log(strikerId, bowlerId, nonStrikerId);
  // Calculate ball number and over
  let currentOver = parseFloat(match.score.overs);
  let overNumber = Math.floor(currentOver);
  let ballNumber = Math.round((currentOver - overNumber) * 10);

  if (ballNumber >= 6) {
    overNumber++;
    ballNumber = 0;
  }
  ballNumber++;

  // Calculate total runs for this ball
  let totalRuns = runs;
  let isExtra = false;
  let extraType = null;

  if (type !== "normal") {
    isExtra = true;
    extraType = type;
    if (type === "wide" || type === "noball") {
      totalRuns = 1 + extraRuns;
    } else {
      totalRuns = extraRuns;
    }
  }

  // Create ball record
  const ballRecord = {
    over: overNumber,
    ball: ballNumber,
    runs: totalRuns,
    isWicket,
    extraType: isExtra ? extraType : null,
    striker: currentStriker,
    bowler: currentBowler,
    timestamp: new Date(),
  };

  match.balls.push(ballRecord);
  match.currentOver.push({
    ball: ballNumber,
    runs: totalRuns,
    isWicket,
    extraType: isExtra ? extraType : null,
    striker: currentStriker,
    bowler: currentBowler,
    timestamp: new Date(),
  });

  // Update match score
  if (!isWicket) {
    match.score.runs += totalRuns;

    if (isExtra) {
      if (extraType === "wide") match.score.extras.wides += 1;
      if (extraType === "noball") match.score.extras.noBalls += 1;
      if (extraType === "bye") match.score.extras.byes += totalRuns;
      if (extraType === "legbye")
        match.score.extras.legByes =
          (match.score.extras.legByes || 0) + totalRuns;
    }
  } else {
    match.score.wickets += 1;
  }

  // Update over count
  if (!isExtra || (type !== "wide" && type !== "noball")) {
    if (ballNumber === 6) {
      match.score.overs = `${overNumber + 1}.0`;
    } else {
      match.score.overs = `${overNumber}.${ballNumber}`;
    }
  }

  // ==================== ✅ BATSMAN STATISTICS UPDATE ====================
  if (!isWicket && !isExtra && type === "normal") {
    if (!match.battingStats) match.battingStats = [];

    // Find existing batsman stat
    let batsmanStat = null;
    for (let i = 0; i < match.battingStats.length; i++) {
      const stat = match.battingStats[i];
      const statPlayerId = stat.player?.toString();
      if (statPlayerId === strikerId) {
        batsmanStat = stat;
        break;
      }
    }

    // If not exists, create new entry
    if (!batsmanStat) {
      match.battingStats.push({
        player: currentStriker,
        runs: 0,
        balls: 0,
        fours: 0,
        sixes: 0,
        strikeRate: 0,
        isOut: false,
        isOnStrike: true,
      });
      batsmanStat = match.battingStats[match.battingStats.length - 1];
    } else {
      batsmanStat.isOnStrike = true;
    }

    // Set other batsmen to not on strike
    for (let i = 0; i < match.battingStats.length; i++) {
      const stat = match.battingStats[i];
      if (stat.player?.toString() !== strikerId) {
        stat.isOnStrike = false;
      }
    }

    // Update batsman statistics
    batsmanStat.runs += totalRuns;
    batsmanStat.balls += 1;
    if (totalRuns === 4) batsmanStat.fours += 1;
    if (totalRuns === 6) batsmanStat.sixes += 1;
    batsmanStat.strikeRate = parseFloat(
      ((batsmanStat.runs / batsmanStat.balls) * 100).toFixed(2),
    );
  }

  // ==================== ✅ BOWLER STATISTICS UPDATE ====================
  if (!isWicket || type === "wide" || type === "noball") {
    if (!match.bowlingStats) match.bowlingStats = [];

    // Find existing bowler stat
    let bowlerStat = null;
    for (let i = 0; i < match.bowlingStats.length; i++) {
      const stat = match.bowlingStats[i];
      const statPlayerId = stat.player?.toString();
      if (statPlayerId === bowlerId) {
        bowlerStat = stat;
        break;
      }
    }

    // If not exists, create new entry
    if (!bowlerStat) {
      match.bowlingStats.push({
        player: currentBowler,
        overs: 0,
        maidens: 0,
        runsGiven: 0,
        wickets: 0,
        economy: 0,
        dots: 0,
        wides: 0,
        noBalls: 0,
      });
      bowlerStat = match.bowlingStats[match.bowlingStats.length - 1];
    }

    // Update runs given
    bowlerStat.runsGiven += totalRuns;

    // Update extras
    if (type === "wide") bowlerStat.wides += 1;
    if (type === "noball") bowlerStat.noBalls += 1;

    // Update dots
    if (totalRuns === 0 && !isWicket && type === "normal") {
      bowlerStat.dots += 1;
    }

    // Update wickets
    if (isWicket) {
      bowlerStat.wickets += 1;
    }

    // Update overs count
    if (type === "normal") {
      const currentOvers = bowlerStat.overs;
      const oversInt = Math.floor(currentOvers);
      const ballsInOver = Math.round((currentOvers - oversInt) * 10);

      if (ballsInOver + 1 >= 6) {
        bowlerStat.overs = oversInt + 1;
      } else {
        bowlerStat.overs = oversInt + (ballsInOver + 1) / 10;
      }
      bowlerStat.economy = parseFloat(
        (bowlerStat.runsGiven / bowlerStat.overs).toFixed(2),
      );
    }
  }

  // ==================== ✅ STRIKE ROTATION ====================
  if (!isWicket) {
    const shouldRotate =
      willRotateStrike !== undefined
        ? willRotateStrike
        : totalRuns === 1 || totalRuns === 3;

    if (shouldRotate && currentNonStriker) {
      const temp = currentStriker;
      currentStriker = currentNonStriker;
      currentNonStriker = temp;

      match.striker = currentStriker;
      match.nonStriker = currentNonStriker;

      const newStrikerId = currentStriker.toString();

      // Update strike status
      if (match.battingStats) {
        for (let i = 0; i < match.battingStats.length; i++) {
          const stat = match.battingStats[i];
          stat.isOnStrike = stat.player?.toString() === newStrikerId;
        }
      }
    }
  }

  // ==================== ✅ HANDLE WICKET ====================
  if (isWicket) {
    const wicketPlayer = wicketPlayerId || currentStriker;
    const wicketPlayerIdStr = wicketPlayer.toString();
    console.log(wicketPlayer, "wicket player for test");
    // Mark batsman as out
    if (match.battingStats) {
      for (let i = 0; i < match.battingStats.length; i++) {
        const stat = match.battingStats[i];
        if (stat.player?.toString() === wicketPlayerIdStr) {
          stat.isOut = true;
          stat.dismissalType = dismissalType || "Bowled";
          stat.isOnStrike = false;
          break;
        }
      }
    }
    // update bolling stat for wicket
    if (match.bowlingStats) {
      for (let i = 0; i < match.bowlingStats.length; i++) {
        const stat = match.bowlingStats[i];
        if (stat.player?.toString() === bowlerId) {
          stat.wickets += 1;
        }
      }
    }

    // Get batting team ID
    const battingTeamName =
      match.innings.current === 1 ? match.teamA.name : match.teamB.name;
    const battingTeamId = await getTeamIdByName(battingTeamName);

    // Get list of players already in battingStats
    const existingPlayerIds = (match.battingStats || []).map((s) =>
      s.player?.toString(),
    );

    // Get next batsman
    const nextBatsman = await Player.findOne({
      teamId: battingTeamId,
      _id: { $nin: existingPlayerIds },
    });
    if (nextBatsman) {
      match.striker = nextBatsman._id;
      const nextBatsmanIdStr = nextBatsman._id.toString();

      // Check if already exists in battingStats
      let existingBatsman = null;
      for (let i = 0; i < match.battingStats.length; i++) {
        if (match.battingStats[i].player?.toString() === nextBatsmanIdStr) {
          existingBatsman = match.battingStats[i];
          break;
        }
      }

      if (existingBatsman) {
        existingBatsman.isOut = false;
        existingBatsman.isOnStrike = true;
      } else {
        match.battingStats.push({
          player: nextBatsman._id,
          runs: 0,
          balls: 0,
          fours: 0,
          sixes: 0,
          strikeRate: 0,
          isOut: false,
          isOnStrike: true,
        });
      }

      // Set other batsmen to not on strike
      for (let i = 0; i < match.battingStats.length; i++) {
        const stat = match.battingStats[i];
        if (stat.player?.toString() !== nextBatsmanIdStr) {
          stat.isOnStrike = false;
        }
      }
    } else {
      match.striker = null;
    }

    match.liveState.message = `Wicket! ${dismissalType || "Bowled"}`;

    if (match.score.wickets >= 10) {
      match.status = "PAUSED";
      match.liveState.message = "Innings complete. Switch innings to continue.";
    }
  }

  // ==================== ✅ UPDATE TARGET for second innings ====================
  if (match.innings.current === 2) {
    const target = match.innings.target;
    if (match.score.runs >= target) {
      match.status = "COMPLETED";
      match.liveState.message = `${match.teamA.name} won the match!`;
    } else if (match.score.wickets >= 10) {
      match.status = "COMPLETED";
      match.liveState.message = `${match.teamB.name} won the match!`;
    }
  }

  // ==================== ✅ END OF OVER - Swap strike ====================
  if (!isExtra && ballNumber === 6) {
    const temp = match.striker;
    match.striker = match.nonStriker;
    match.nonStriker = temp;
    match.currentOver = [];

    // Update strike status
    if (match.battingStats) {
      const newStrikerId = match.striker?.toString();
      for (let i = 0; i < match.battingStats.length; i++) {
        match.battingStats[i].isOnStrike =
          match.battingStats[i].player?.toString() === newStrikerId;
      }
    }
  }

  await match.save();

  // ✅ Return POPULATED match data
  const populatedMatch = await Match.findById(matchId)
    .populate("striker", "name role jerseyNumber")
    .populate("nonStriker", "name role jerseyNumber")
    .populate("bowler", "name role jerseyNumber")
    .populate("teamA._id", "name shortName logo")
    .populate("teamB._id", "name shortName logo")
    .populate("battingStats.player", "name role jerseyNumber")
    .populate("bowlingStats.player", "name role jerseyNumber");

  // Emit socket event
  const io = req.app.get("io");
  if (io) {
    io.to(`match_${matchId}`).emit("match:update", {
      matchId,
      match: populatedMatch,
      type: "BALL_ADDED",
      ball: ballRecord,
    });
  }

  return res
    .status(200)
    .json(new ApiResponse(200, populatedMatch, "Ball added successfully"));
});

// ==================== UNDO LAST BALL ====================
export const undoLastBall = asyncHandler(async (req, res) => {
  const { matchId } = req.params;

  const match = await Match.findById(matchId);
  if (!match) throw new ApiError(404, "Match not found");
  if (match.balls.length === 0) throw new ApiError(400, "No balls to undo");

  const lastBall = match.balls.pop();

  // Remove from current over if it's the last ball
  if (match.currentOver.length > 0) {
    match.currentOver.pop();
  }

  // Revert score
  if (!lastBall.isWicket) {
    match.score.runs -= lastBall.runs;

    // Revert extras
    if (lastBall.extraType) {
      if (lastBall.extraType === "wide") match.score.extras.wides -= 1;
      if (lastBall.extraType === "noball") match.score.extras.noBalls -= 1;
      if (lastBall.extraType === "bye")
        match.score.extras.byes -= lastBall.runs;
      if (lastBall.extraType === "legbye")
        match.score.extras.legByes =
          (match.score.extras.legByes || 0) - lastBall.runs;
    }
  } else {
    match.score.wickets -= 1;
  }

  // Revert overs
  const overs = parseFloat(match.score.overs);
  if (overs > 0) {
    const overNumber = Math.floor(overs);
    let ballNumber = Math.round((overs - overNumber) * 10);

    if (ballNumber === 0 && overNumber > 0) {
      match.score.overs = `${overNumber - 1}.6`;
    } else {
      match.score.overs = `${overNumber}.${ballNumber - 1}`;
    }
  }

  await match.save();

  // Emit socket event
  const io = req.app.get("io");
  if (io) {
    io.to(`match_${matchId}`).emit("match:update", { matchId, undone: true });
  }

  return res
    .status(200)
    .json(new ApiResponse(200, match, "Last ball undone successfully"));
});

// ==================== SWITCH INNINGS ====================
export const switchInnings = asyncHandler(async (req, res) => {
  const { matchId } = req.params;

  const match = await Match.findById(matchId);
  if (!match) throw new ApiError(404, "Match not found");

  if (match.innings.current === 1) {
    // Set target for second innings
    match.innings.target = match.score.runs + 1;
    match.innings.current = 2;

    // Reset score for batting team
    match.score.runs = 0;
    match.score.wickets = 0;
    match.score.overs = "0.0";
    match.score.extras = { wides: 0, noBalls: 0, byes: 0, legByes: 0 };

    // Reset players
    match.striker = null;
    match.nonStriker = null;
    match.currentOver = [];

    match.liveState.message = `Innings 2 started. Target: ${match.innings.target}`;
  } else {
    match.status = "COMPLETED";
    const winner =
      match.score.runs >= match.innings.target
        ? match.teamA.name
        : match.teamB.name;
    match.liveState.message = `${winner} won the match!`;
  }

  await match.save();

  const io = req.app.get("io");
  if (io) {
    io.to(`match_${matchId}`).emit("match:update", {
      matchId,
      inningsSwitched: true,
    });
  }

  return res
    .status(200)
    .json(new ApiResponse(200, match, "Innings switched successfully"));
});

// ==================== UPDATE MATCH STATUS ====================
export const updateMatchStatus = asyncHandler(async (req, res) => {
  const { matchId } = req.params;
  const { status } = req.body;

  if (!["UPCOMING", "LIVE", "PAUSED", "COMPLETED"].includes(status)) {
    throw new ApiError(400, "Invalid status");
  }

  const match = await Match.findById(matchId);
  if (!match) throw new ApiError(404, "Match not found");

  match.status = status;
  match.liveState.active = status === "LIVE";
  match.liveState.event = `MATCH_${status}`;
  match.liveState.message = `Match ${status.toLowerCase()}`;

  await match.save();

  const io = req.app.get("io");
  if (io) {
    io.to(`match_${matchId}`).emit("match:update", { matchId, status });
  }

  return res
    .status(200)
    .json(new ApiResponse(200, match, `Match status updated to ${status}`));
});

// ==================== UPDATE PLAYERS (Striker/Non-Striker/Bowler) ====================
export const updateMatchPlayers = asyncHandler(async (req, res) => {
  const { matchId } = req.params;
  const { striker, nonStriker, bowler } = req.body;

  const match = await Match.findById(matchId);
  if (!match) throw new ApiError(404, "Match not found");

  if (striker) match.striker = striker;
  if (nonStriker) match.nonStriker = nonStriker;
  if (bowler) match.bowler = bowler;

  await match.save();

  return res
    .status(200)
    .json(new ApiResponse(200, match, "Players updated successfully"));
});

// ==================== GET MATCH DETAILS ====================
export const getMatch = asyncHandler(async (req, res) => {
  const { matchId } = req.params;

  const match = await Match.findById(matchId)
    .populate("striker", "name role")
    .populate("nonStriker", "name role")
    .populate("bowler", "name role")
    .populate("squad.teamA", "name role jerseyNumber")
    .populate("squad.teamB", "name role jerseyNumber")
    .populate("balls.striker", "name")
    .populate("balls.bowler", "name");

  if (!match) throw new ApiError(404, "Match not found");

  return res
    .status(200)
    .json(new ApiResponse(200, match, "Match fetched successfully"));
});
export const getMatchById = asyncHandler(async (req, res) => {
  const { id } = req.params;

  const match = await Match.findById(id)
    .populate("striker", "name role")
    .populate("nonStriker", "name role")
    .populate("bowler", "name role")
    .populate("squad.teamA", "name role jerseyNumber")
    .populate("squad.teamB", "name role jerseyNumber")
    .populate("balls.striker", "name")
    .populate("balls.bowler", "name");

  if (!match) throw new ApiError(404, "Match not found");

  return res
    .status(200)
    .json(new ApiResponse(200, match, "Match fetched successfully"));
});
// ==================== GET ALL MATCHES ====================
export const getAllMatches = asyncHandler(async (req, res) => {
  const { status, tournamentName } = req.query;

  let filter = {};
  if (status) filter.status = status;
  if (tournamentName) filter.tournamentName = tournamentName;

  const matches = await Match.find(filter)
    .sort("-createdAt")
    .populate("striker", "name")
    .populate("bowler", "name");

  return res
    .status(200)
    .json(new ApiResponse(200, matches, "Matches fetched successfully"));
});

// Helper function to get team ID by name
export const endMatch = asyncHandler(async (req, res) => {
  const { matchId } = req.params;

  const match = await Match.findById(matchId);
  if (!match) throw new ApiError(404, "Match not found");

  match.status = "COMPLETED";
  match.liveState.active = false;
  match.liveState.event = "MATCH_ENDED";
  match.liveState.message = "Match has ended";

  await match.save();

  const io = req.app.get("io");
  if (io) {
    io.to(`match_${matchId}`).emit("match:update", {
      matchId,
      status: "COMPLETED",
    });
  }

  return res
    .status(200)
    .json(new ApiResponse(200, match, "Match ended successfully"));
});
export const getMatchCommentary = asyncHandler(async (req, res) => {
  const { matchId } = req.params;

  const match = await Match.findById(matchId)
    .populate("balls.striker", "name")
    .populate("balls.bowler", "name");

  if (!match) throw new ApiError(404, "Match not found");

  const commentary = match.balls.map((ball) => {
    let desc = `${ball.over}.${ball.ball} - ${ball.striker.name} to ${ball.bowler.name}: `;

    if (ball.extraType) {
      desc += `Extra (${ball.extraType}) - ${ball.runs} runs`;
    } else if (ball.isWicket) {
      desc += `Wicket! (${ball.dismissalType || "Unknown"})`;
    } else {
      desc += `${ball.runs} runs`;
    }

    return {
      over: ball.over,
      ball: ball.ball,
      description: desc,
      timestamp: ball.timestamp,
    };
  });

  return res
    .status(200)
    .json(
      new ApiResponse(200, commentary, "Match commentary fetched successfully"),
    );
});
export const getMatchScorecard = asyncHandler(async (req, res) => {
  const { matchId } = req.params;

  const match = await Match.findById(matchId)
    .populate("striker", "name")
    .populate("nonStriker", "name")
    .populate("bowler", "name")
    .populate("squad.teamA", "name role jerseyNumber")
    .populate("squad.teamB", "name role jerseyNumber");

  if (!match) throw new ApiError(404, "Match not found");

  const scorecard = {
    teamA: {
      name: match.teamA.name,
      runs: match.score.runs,
      wickets: match.score.wickets,
      overs: match.score.overs,
      extras: match.score.extras,
      players: match.squad.teamA,
    },
    teamB: {
      name: match.teamB.name,
      runs: match.innings.current === 2 ? match.score.runs : 0,
      wickets: match.innings.current === 2 ? match.score.wickets : 0,
      overs: match.innings.current === 2 ? match.score.overs : "0.0",
      extras:
        match.innings.current === 2
          ? match.score.extras
          : { wides: 0, noBalls: 0, byes: 0, legByes: 0 },
      players: match.squad.teamB,
    },
    currentStriker: match.striker,
    currentNonStriker: match.nonStriker,
    currentBowler: match.bowler,
    toss: match.toss,
    innings: match.innings,
  };

  return res
    .status(200)
    .json(
      new ApiResponse(200, scorecard, "Match scorecard fetched successfully"),
    );
});
export const pauseMatch = asyncHandler(async (req, res) => {
  const { matchId } = req.params;

  const match = await Match.findById(matchId);
  if (!match) throw new ApiError(404, "Match not found");

  match.status = "PAUSED";
  match.liveState.active = false;
  match.liveState.event = "MATCH_PAUSED";
  match.liveState.message = "Match has been paused";

  await match.save();

  const io = req.app.get("io");
  if (io) {
    io.to(`match_${matchId}`).emit("match:update", {
      matchId,
      status: "PAUSED",
    });
  }

  return res
    .status(200)
    .json(new ApiResponse(200, match, "Match paused successfully"));
});
export const startMatch = asyncHandler(async (req, res) => {
  const { matchId } = req.params;

  const match = await Match.findById(matchId);
  if (!match) throw new ApiError(404, "Match not found");

  match.status = "LIVE";
  match.liveState.active = true;
  match.liveState.event = "MATCH_STARTED";
  match.liveState.message = "Match has started";

  await match.save();

  const io = req.app.get("io");
  if (io) {
    io.to(`match_${matchId}`).emit("match:update", {
      matchId,
      status: "LIVE",
    });
  }

  return res
    .status(200)
    .json(new ApiResponse(200, match, "Match started successfully"));
});
export const setLivePlayers = asyncHandler(async (req, res) => {
  const { matchId } = req.params;
  console.log(matchId, "matcg controller");
  const { striker, nonStriker, bowler } = req.body;

  const match = await Match.findById(matchId);
  if (!match) throw new ApiError(404, "Match not found");

  if (striker) match.striker = striker;
  if (nonStriker) match.nonStriker = nonStriker;
  if (bowler) match.bowler = bowler;

  await match.save();

  return res
    .status(200)
    .json(new ApiResponse(200, match, "Live players updated successfully"));
});
export const setSquad = asyncHandler(async (req, res) => {
  const { matchId } = req.params;
  const { teamAPlayers, teamBPlayers } = req.body;

  const match = await Match.findById(matchId);
  if (!match) throw new ApiError(404, "Match not found");

  if (teamAPlayers) {
    match.squad.teamA = teamAPlayers;
  }
  if (teamBPlayers) {
    match.squad.teamB = teamBPlayers;
  }

  await match.save();
  return res
    .status(200)
    .json(new ApiResponse(200, match, "Squad updated successfully"));
});
