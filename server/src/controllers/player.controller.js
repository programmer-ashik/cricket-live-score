import Player from "../models/player.model.js";
import asyncHandler from "../utils/asyncHandler.js";
import ApiError from "../utils/ApiError.js";
import ApiResponse from "../utils/ApiResponse.js";
import Team from "../models/team.model.js";
import mongoose from "mongoose";

export const createPlayer = asyncHandler(async (req, res) => {
  const { name, role, teamId, jerseyNumber, battingStyle, bowlingStyle } =
    req.body;
  const session = await mongoose.startSession();
  try {
    session.startTransaction();
    // 1. Create player
    const player = await Player.create(
      [
        {
          name,
          role,
          team: teamId,
          jerseyNumber,
          battingStyle,
          bowlingStyle,
        },
      ],
      { session },
    );
    // 2. Add player to team
    await Team.findByIdAndUpdate(
      teamId,
      { $push: { players: player[0]._id } },
      { session },
    );
    await session.commitTransaction();
    return res
      .status(201)
      .json(new ApiResponse(201, player[0], "Player created successfully"));
  } catch (error) {
    await session.abortTransaction();
    console.error("Transaction failed:", error);
    throw error;
  } finally {
    await session.endSession();
  }
});
// ======================
// GET ALL PLAYERS
// ======================
export const getPlayers = asyncHandler(async (req, res) => {
  const players = await Player.find();

  return res.json(
    new ApiResponse(200, players, "Players fetched successfully"),
  );
});

// ======================
// GET PLAYERS BY TEAM
// ======================
// export const getPlayersByTeam = asyncHandler(async (req, res) => {
//   const { teamId } = req.params;
//   console.log(teamId, "get players by team");
//   if (!teamId) throw new ApiError(400, "Team ID required");

//   // Validate ObjectId
//   if (!mongoose.Types.ObjectId.isValid(teamId)) {
//     throw new ApiError(400, "Invalid team ID format");
//   }
//   const players = await Player.findById({ teamId }).populate("team", "name");

//   return res.json(new ApiResponse(200, players, "Team players fetched"));
// });

// ======================
// DELETE PLAYER
// ======================
export const deletePlayer = asyncHandler(async (req, res) => {
  const { id } = req.params;

  const player = await Player.findById(id);

  if (!player) throw new ApiError(404, "Player not found");

  await player.deleteOne();

  return res.json(new ApiResponse(200, null, "Player deleted successfully"));
});
