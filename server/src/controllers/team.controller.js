import Team from "../models/team.model.js";
import Player from "../models/player.model.js";
import asyncHandler from "../utils/asyncHandler.js";
import ApiError from "../utils/ApiError.js";
import ApiResponse from "../utils/ApiResponse.js";

// =======================
// CREATE TEAM
// =======================
export const createTeam = asyncHandler(async (req, res) => {
  const { name, shortName, logo, coach } = req.body;

  if (!name) throw new ApiError(400, "Team name is required");
  if (!shortName) throw new ApiError(400, "Short name is required");

  const existing = await Team.findOne({ name });

  if (existing) {
    throw new ApiError(400, "Team already exists");
  }

  const team = await Team.create({
    name,
    shortName,
    logo,
    coach,
    players: [],
  });

  return res
    .status(201)
    .json(new ApiResponse(201, team, "Team created successfully"));
});

// =======================
// GET ALL TEAMS
// =======================
export const getTeams = asyncHandler(async (req, res) => {
  const teams = await Team.find().populate("players").populate("captain");
  return res.json(new ApiResponse(200, teams, "Teams fetched successfully"));
});

// =======================
// GET TEAM BY ID
// =======================
export const getTeamById = asyncHandler(async (req, res) => {
  const { id } = req.params;

  const team = await Team.findById(id).populate("players").populate("captain");
  if (!team) {
    throw new ApiError(404, "Team not found");
  }

  return res.json(new ApiResponse(200, team, "Team fetched successfully"));
});

// =======================
// ADD PLAYER TO TEAM
// =======================
export const addPlayerToTeam = asyncHandler(async (req, res) => {
  const { teamId, playerId } = req.body;

  if (!teamId) throw new ApiError(400, "teamId is required");
  if (!playerId) throw new ApiError(400, "playerId is required");

  const team = await Team.findById(teamId);
  if (!team) throw new ApiError(404, "Team not found");

  const player = await Player.findById(playerId);
  if (!player) throw new ApiError(404, "Player not found");

  // prevent duplicate
  if (team.players.includes(playerId)) {
    throw new ApiError(400, "Player already in team");
  }

  team.players.push(playerId);

  // also update player team field
  player.team = team.name;

  await player.save();
  await team.save();

  return res.json(new ApiResponse(200, team, "Player added to team"));
});

// =======================
// REMOVE PLAYER FROM TEAM
// =======================
export const removePlayerFromTeam = asyncHandler(async (req, res) => {
  const { teamId, playerId } = req.body;

  const team = await Team.findById(teamId);
  if (!team) throw new ApiError(404, "Team not found");

  team.players = team.players.filter((p) => p.toString() !== playerId);

  await team.save();

  return res.json(new ApiResponse(200, team, "Player removed from team"));
});

// =======================
// ASSIGN CAPTAIN
// =======================
export const assignCaptain = asyncHandler(async (req, res) => {
  const { teamId, playerId } = req.params;
  const team = await Team.findById(teamId);
  if (!team) throw new ApiError(404, "Team not found");

  if (!team.players.includes(playerId)) {
    throw new ApiError(400, "Player must be in team first");
  }

  team.captain = playerId;

  await team.save();

  return res.json(new ApiResponse(200, team, "Captain assigned successfully"));
});
// ✅ Best Practice
export const deleteTeam = asyncHandler(async (req, res) => {
  const { teamId } = req.params;
  // 1. Remove team reference from players (make them orphan)
  await Player.updateMany({ team: teamId }, { $unset: { team: "" } });
  // 2. Delete the team
  await Team.findByIdAndDelete(teamId);
  return res
    .status(200)
    .json(
      new ApiResponse(
        200,
        null,
        "Team deleted. Players are now available for other teams.",
      ),
    );
});
export const updateTeam = asyncHandler(async (req, res) => {
  const { teamId } = req.params;
  const { name, shortName, logo, coach } = req.body;

  const team = await Team.findById(teamId);
  if (!team) throw new ApiError(404, "Team not found");
  if (name) team.name = name;
  if (shortName) team.shortName = shortName;
  if (logo) team.logo = logo;
  if (coach) team.coach = coach;
  await team.save();
  return res.json(new ApiResponse(200, team, "Team updated successfully"));
});
