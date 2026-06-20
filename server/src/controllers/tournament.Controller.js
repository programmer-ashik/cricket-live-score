import asyncHandler from "../utils/asyncHandler.js";
import ApiError from "../utils/ApiError.js";
import ApiResponse from "../utils/ApiResponse.js";
import { Tournament } from "../models/tournament.model.js";

// =======================
// CREATE TOURNAMENT
// =======================
export const createTournament = asyncHandler(async (req, res) => {
  const { name, season, format, status } = req.body;
  if (!name) throw new ApiError(400, "Tournament name is required");
  if (!season) throw new ApiError(400, "Season is required");

  const tournament = await Tournament.create({
    name,
    season,
    format: format || "T20",
    status: status || "UPCOMING",
    teams: [],
    matches: [],
  });

  return res
    .status(201)
    .json(new ApiResponse(201, tournament, "Tournament created successfully"));
});

// =======================
// GET ALL TOURNAMENTS
// =======================
export const getTournaments = asyncHandler(async (req, res) => {
  const tournaments = await Tournament.find()
    .populate("teams", "name shortName logo")
    .populate("matches", "status teamA teamB score")
    .sort({ createdAt: -1 });
  return res
    .status(200)
    .json(
      new ApiResponse(200, tournaments, "Tournaments fetched successfully"),
    );
});

// =======================
// GET SINGLE TOURNAMENT
// =======================
export const getTournament = asyncHandler(async (req, res) => {
  const { id } = req.params;

  const tournament = await Tournament.findById(id)
    .populate("teams", "name shortName logo captain players")
    .populate("matches", "status teamA teamB score winner");

  if (!tournament) throw new ApiError(404, "Tournament not found");

  return res
    .status(200)
    .json(new ApiResponse(200, tournament, "Tournament fetched successfully"));
});

// =======================
// UPDATE TOURNAMENT
// =======================
export const updateTournament = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const updates = req.body;

  const tournament = await Tournament.findByIdAndUpdate(
    id,
    { ...updates, updatedAt: new Date() },
    { new: true, runValidators: true },
  );

  if (!tournament) throw new ApiError(404, "Tournament not found");

  return res
    .status(200)
    .json(new ApiResponse(200, tournament, "Tournament updated successfully"));
});

// =======================
// DELETE TOURNAMENT
// =======================
export const deleteTournament = asyncHandler(async (req, res) => {
  const { id } = req.params;

  const tournament = await Tournament.findByIdAndDelete(id);
  if (!tournament) throw new ApiError(404, "Tournament not found");

  return res
    .status(200)
    .json(new ApiResponse(200, null, "Tournament deleted successfully"));
});

// =======================
// ADD TEAM TO TOURNAMENT
// =======================
export const addTeamToTournament = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { teamId } = req.body;

  const tournament = await Tournament.findById(id);
  if (!tournament) throw new ApiError(404, "Tournament not found");

  if (!tournament.teams.includes(teamId)) {
    tournament.teams.push(teamId);
    await tournament.save();
  }

  return res
    .status(200)
    .json(new ApiResponse(200, tournament, "Team added to tournament"));
});

// =======================
// REMOVE TEAM FROM TOURNAMENT
// =======================
export const removeTeamFromTournament = asyncHandler(async (req, res) => {
  const { id, teamId } = req.params;

  const tournament = await Tournament.findById(id);
  if (!tournament) throw new ApiError(404, "Tournament not found");

  tournament.teams = tournament.teams.filter((t) => t.toString() !== teamId);
  await tournament.save();

  return res
    .status(200)
    .json(new ApiResponse(200, tournament, "Team removed from tournament"));
});

// =======================
// ADD MATCH TO TOURNAMENT
// =======================
export const addMatchToTournament = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { matchId } = req.body;

  const tournament = await Tournament.findById(id);
  if (!tournament) throw new ApiError(404, "Tournament not found");

  if (!tournament.matches.includes(matchId)) {
    tournament.matches.push(matchId);
    await tournament.save();
  }

  return res
    .status(200)
    .json(new ApiResponse(200, tournament, "Match added to tournament"));
});

// =======================
// GET POINTS TABLE
// =======================
export const getPointsTable = asyncHandler(async (req, res) => {
  const { id } = req.params;

  const tournament = await Tournament.findById(id)
    .populate("teams", "name shortName logo")
    .populate({
      path: "matches",
      match: { status: "COMPLETED" },
    });

  if (!tournament) throw new ApiError(404, "Tournament not found");

  // Calculate points table
  const pointsTable = tournament.teams.map((team) => {
    const teamMatches = tournament.matches.filter(
      (match) =>
        match.teamA?.name === team.name || match.teamB?.name === team.name,
    );

    let played = 0,
      won = 0,
      lost = 0,
      nr = 0,
      points = 0;
    let runsScored = 0,
      oversFaced = 0,
      runsConceded = 0,
      oversBowled = 0;

    teamMatches.forEach((match) => {
      played++;

      // Determine if team won or lost
      if (match.winner === team.name) {
        won++;
        points += 2;
      } else if (match.winner === "Draw" || match.winner === "No Result") {
        nr++;
        points += 1;
      } else if (match.winner && match.winner !== team.name) {
        lost++;
      }

      // Calculate NRR components (simplified)
      if (match.teamA?.name === team.name && match.teamAScore) {
        runsScored += match.teamAScore.runs || 0;
        oversFaced += parseFloat(match.teamAScore.overs) || 0;
        runsConceded += match.teamBScore?.runs || 0;
        oversBowled += parseFloat(match.teamBScore?.overs) || 0;
      } else if (match.teamB?.name === team.name && match.teamBScore) {
        runsScored += match.teamBScore.runs || 0;
        oversFaced += parseFloat(match.teamBScore.overs) || 0;
        runsConceded += match.teamAScore?.runs || 0;
        oversBowled += parseFloat(match.teamAScore?.overs) || 0;
      }
    });

    const netRunRate =
      oversBowled > 0 && oversFaced > 0
        ? (runsScored / oversFaced - runsConceded / oversBowled).toFixed(3)
        : "0.000";

    return {
      teamId: team._id,
      teamName: team.name,
      shortName: team.shortName,
      logo: team.logo,
      played,
      won,
      lost,
      nr,
      points,
      nrr: netRunRate,
    };
  });

  // Sort by points, then NRR
  pointsTable.sort((a, b) => {
    if (a.points !== b.points) return b.points - a.points;
    return parseFloat(b.nrr) - parseFloat(a.nrr);
  });

  return res
    .status(200)
    .json(
      new ApiResponse(200, pointsTable, "Points table fetched successfully"),
    );
});
