import scoreService from "../services/score.service.js";
import asyncHandler from "../utils/asyncHandler.js";
import ApiError from "../utils/ApiError.js";
import ApiResponse from "../utils/ApiResponse.js";
// ADD BALL
const addBall = asyncHandler(async (req, res) => {
  const io = req.app.get("io");

  const { matchId, runs, isWicket, extraType } = req.body;

  // ======================
  // VALIDATIONS
  // ======================

  if (!matchId) {
    throw new ApiError(400, "matchId is required");
  }

  if (runs === undefined || runs === null) {
    throw new ApiError(400, "runs is required");
  }

  if (typeof runs !== "number") {
    throw new ApiError(400, "runs must be a number");
  }

  if (runs < 0) {
    throw new ApiError(400, "runs cannot be negative");
  }

  if (runs > 6) {
    throw new ApiError(400, "invalid runs value");
  }

  if (isWicket && typeof isWicket !== "boolean") {
    throw new ApiError(400, "isWicket must be boolean");
  }

  if (extraType && typeof extraType !== "string") {
    throw new ApiError(400, "extraType must be string");
  }

  // ======================
  // SERVICE CALL
  // ======================

  const match = await scoreService.addBall(matchId, req.body, io);

  return res
    .status(200)
    .json(new ApiResponse(200, match, "Ball added successfully"));
});
// UNDO BALL
const undoBall = asyncHandler(async (req, res) => {
  const io = req.app.get("io");

  const { matchId } = req.body;

  if (!matchId) {
    throw new ApiError(400, "matchId is required");
  }

  const match = await scoreService.undoBall(matchId, io);

  return res
    .status(200)
    .json(new ApiResponse(200, match, "Last ball undone successfully"));
});
export { addBall, undoBall };
