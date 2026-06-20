import { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { FiArrowLeft, FiTv, FiPlay, FiPause } from "react-icons/fi";
import toast from "react-hot-toast";
import { useMatch } from "../hooks/useMatch";
import { useTeams } from "../hooks/useTeams";
import { ScoreDisplay } from "../components/LiveMatchControl/ScoreDisplay";
import { ScoringControls } from "../components/LiveMatchControl/ScoringControls";
import { PlayerControls } from "../components/LiveMatchControl/PlayerControls";
import { RecentBalls } from "../components/LiveMatchControl/RecentBalls";
import {
  TossModal,
  ExtraModal,
  WicketModal,
} from "../components/LiveMatchControl/Modals";

export default function LiveMatchControl() {
  const { matchId } = useParams();
  const navigate = useNavigate();
  // Custom hooks
  const {
    match,
    loading,
    lastUpdate,
    addBall,
    undoLastBall,
    updateMatchStatus,
    switchInnings,
    updatePlayer,
    conductToss,
  } = useMatch(matchId);
  const { teams } = useTeams(match?.teamA?._id, match?.teamB?._id);
  console.log(match);
  // Local state
  const [actionLoading, setActionLoading] = useState(false);
  const [showTossModal, setShowTossModal] = useState(false);
  const [showWicketModal, setShowWicketModal] = useState(false);
  const [showExtraModal, setShowExtraModal] = useState(false);
  const [tossData, setTossData] = useState({ winner: "", decision: "bat" });
  const [wicketData, setWicketData] = useState({
    dismissalType: "Bowled",
    wicketPlayerId: "",
    fielderId: "",
  });
  const [extraData, setExtraData] = useState({ type: "wide", extraRuns: 0 });

  // Calculate stats
  const calculateRunRate = (runs, overs) => {
    if (!overs || overs === 0) return "0.00";
    const oversDecimal = parseFloat(overs);
    if (isNaN(oversDecimal) || oversDecimal === 0) return "0.00";
    return (runs / oversDecimal).toFixed(2);
  };

  const currentScore = match?.score || { runs: 0, wickets: 0, overs: "0.0" };
  const currentOvers = parseFloat(currentScore.overs) || 0;
  const oversLeft = match?.totalOvers - currentOvers;
  const target = match?.innings?.target || 0;
  const currentRunRate = calculateRunRate(currentScore.runs, currentOvers);
  const requiredRunRate = (() => {
    if (!target || oversLeft <= 0) return "0.00";
    const runsNeeded = target - currentScore.runs;
    if (runsNeeded <= 0) return "0.00";
    return (runsNeeded / oversLeft).toFixed(2);
  })();

  // Determine teams
  const battingTeam =
    match?.innings?.current === 1 ? match?.teamA : match?.teamB;
  const bowlingTeam =
    match?.innings?.current === 1 ? match?.teamB : match?.teamA;
  const battingTeamPlayers =
    battingTeam?._id === match?.teamA?._id ? teams.teamA : teams.teamB;
  const bowlingTeamPlayers =
    bowlingTeam?._id === match?.teamA?._id ? teams.teamA : teams.teamB;
  // console.log(battingTeamPlayers, "batting", bowlingTeamPlayers);
  // console.log(match);
  // Parse recent balls
  const isLive = match?.status === "LIVE";
  const isUpcoming = match?.status === "UPCOMING";
  const isPaused = match?.status === "PAUSED";

  // Handlers
  const handleAddBall = async (runs, isBoundary = false) => {
    if (!isLive) {
      toast.error("Match is not live");
      return;
    }
    if (!match?.striker || !match?.bowler) {
      toast.error("Please select striker and bowler first");
      return;
    }

    setActionLoading(true);
    try {
      const isOddRun = runs === 1 || runs === 3;
      await addBall({
        runs,
        isBoundary,
        type: "normal",
        striker: match.striker,
        bowler: match.bowler,
        nonStriker: match.nonStriker,
        willRotateStrike: isOddRun,
      });
    } finally {
      setActionLoading(false);
    }
  };

  const handleExtraClick = (type) => {
    setExtraData({ type, extraRuns: 0 });
    setShowExtraModal(true);
  };

  const submitExtra = async () => {
    setActionLoading(true);
    try {
      const totalRuns =
        extraData.type === "wide" || extraData.type === "noball"
          ? 1 + extraData.extraRuns
          : extraData.extraRuns;
      await addBall({
        type: extraData.type,
        runs: totalRuns,
        extraRuns: extraData.extraRuns,
        striker: match?.striker,
        bowler: match?.bowler,
        isExtra: true,
      });
      setShowExtraModal(false);
    } finally {
      setActionLoading(false);
    }
  };

  const submitWicket = async () => {
    // setActionLoading(true);
    try {
      await addBall({
        isWicket: true,
        dismissalType: wicketData.dismissalType,
        wicketPlayerId: wicketData.wicketPlayerId || match?.striker,
        fielderId: wicketData.fielderId || null,
        bowler: match?.bowler,
      });
      setShowWicketModal(false);
      setWicketData({
        dismissalType: "Bowled",
        wicketPlayerId: "",
        fielderId: "",
      });
    } finally {
      setActionLoading(false);
    }
  };

  const handleTossSubmit = async () => {
    if (!tossData.winner) {
      toast.error("Please select toss winner");
      return;
    }

    setActionLoading(true);
    try {
      await conductToss({
        toss: {
          winner: tossData.winner,
          decision: tossData.decision.toUpperCase(),
        },
      });
      toast.success(
        `Toss completed! ${tossData.winner === match?.teamA?._id ? match?.teamA?.name : match?.teamB?.name} chose to ${tossData.decision}`,
      );
      setShowTossModal(false);
    } finally {
      setActionLoading(false);
    }
  };
  // console.log(match);
  if (loading) {
    return (
      <div className='flex items-center bg-transparent justify-center h-96'>
        <div className='text-center'>
          <div className='w-12 h-12 border-4 border-sports-accent border-t-transparent rounded-full animate-spin mx-auto mb-4'></div>
          <p className='text-gray-400'>Loading match...</p>
        </div>
      </div>
    );
  }

  if (!match) {
    return (
      <div className='text-center py-12'>
        <p className='text-gray-400'>Match not found</p>
        <button
          onClick={() => navigate("/matches")}
          className='btn-primary mt-4'
        >
          Back to Matches
        </button>
      </div>
    );
  }

  return (
    <div className='space-y-6 pb-8'>
      {/* Header */}
      <div className='flex justify-between items-center'>
        <button
          onClick={() => navigate("/matches")}
          className='text-gray-400 hover:text-white flex items-center gap-2'
        >
          <FiArrowLeft size={18} /> Back to Matches
        </button>
        <button
          onClick={() =>
            window.open(`/overlay/scoreboard?matchId=${matchId}`, "_blank")
          }
          className='p-2 rounded-lg bg-sports-accent/20 text-sports-accent hover:bg-sports-accent/30 transition-colors'
        >
          <FiTv size={20} />
        </button>
      </div>

      {/* Match Header */}
      <div className='glass-card p-6'>
        <div className='flex justify-between items-center'>
          <div>
            <h1 className='text-2xl font-display font-bold'>
              {match.tournamentName || "International Match"}
            </h1>
            <p className='text-gray-400 text-sm mt-1'>
              {match.venue || "Venue TBD"}
            </p>
          </div>
          <div
            className={`px-3 py-1 rounded-full text-xs font-bold ${isLive ? "bg-red-500/20 text-red-500 animate-pulse" : isPaused ? "bg-yellow-500/20 text-yellow-500" : "bg-blue-500/20 text-blue-500"}`}
          >
            {match.status}
          </div>
        </div>
        {match.toss?.winner && (
          <div className='mt-3 pt-3 border-t border-sports-border text-sm text-gray-400'>
            Toss:{" "}
            {match.toss.winner === match.teamA?.name
              ? match.teamA?.name
              : match.teamB?.name}{" "}
            won and chose to {match.toss.decision}
          </div>
        )}
      </div>

      {/* Score Display */}
      <ScoreDisplay
        match={match}
        battingTeam={battingTeam}
        bowlingTeam={bowlingTeam}
        currentScore={currentScore}
        target={target}
        currentRunRate={currentRunRate}
        requiredRunRate={requiredRunRate}
        oversLeft={oversLeft}
        isLive={isLive}
      />

      {/* Scoring and Player Controls */}
      <div className='grid grid-cols-1 lg:grid-cols-3 gap-6'>
        <ScoringControls
          isLive={isLive}
          actionLoading={actionLoading}
          onAddBall={handleAddBall}
          onExtraClick={handleExtraClick}
          onWicket={() => setShowWicketModal(true)}
          onUndo={undoLastBall}
        />
        <PlayerControls
          battingTeamPlayers={battingTeamPlayers}
          bowlingTeamPlayers={bowlingTeamPlayers}
          match={match}
          isLive={isLive}
          onUpdatePlayer={updatePlayer}
        />
      </div>

      {/* Match Controls */}
      <div className='flex flex-wrap gap-3'>
        {isUpcoming && !match.toss?.winner && (
          <button
            onClick={() => setShowTossModal(true)}
            disabled={actionLoading}
            className='btn-primary flex-1 flex items-center justify-center gap-2'
          >
            <FiPlay size={18} /> CONDUCT TOSS & START
          </button>
        )}
        {isLive && (
          <button
            onClick={() => updateMatchStatus("PAUSED")}
            disabled={actionLoading}
            className='bg-yellow-600 hover:bg-yellow-700 text-white p-3 rounded-xl font-bold flex-1 flex items-center justify-center gap-2'
          >
            <FiPause size={18} /> PAUSE MATCH
          </button>
        )}
        {isPaused && (
          <button
            onClick={() => updateMatchStatus("LIVE")}
            disabled={actionLoading}
            className='btn-primary flex-1 flex items-center justify-center gap-2'
          >
            <FiPlay size={18} /> RESUME MATCH
          </button>
        )}
        {!isPaused && isLive && match?.innings?.current === 1 && (
          <button
            onClick={switchInnings}
            disabled={actionLoading}
            className='bg-purple-600 hover:bg-purple-700 text-white p-3 rounded-xl font-bold flex-1 flex items-center justify-center gap-2'
          >
            SWITCH INNINGS
          </button>
        )}
      </div>

      {/* Last Update Time */}
      {lastUpdate && isLive && (
        <div className='text-center'>
          <p className='text-xs text-gray-500'>
            Last updated: {lastUpdate.toLocaleTimeString()}
          </p>
        </div>
      )}

      {/* Modals */}
      {showTossModal && (
        <TossModal
          match={match}
          tossData={tossData}
          setTossData={setTossData}
          onSubmit={handleTossSubmit}
          onClose={() => setShowTossModal(false)}
          loading={actionLoading}
        />
      )}
      {showExtraModal && (
        <ExtraModal
          extraData={extraData}
          setExtraData={setExtraData}
          onSubmit={submitExtra}
          onClose={() => setShowExtraModal(false)}
          loading={actionLoading}
        />
      )}
      {showWicketModal && (
        <WicketModal
          match={match}
          wicketData={wicketData}
          setWicketData={setWicketData}
          bowlingTeamPlayers={bowlingTeamPlayers}
          battingTeamPlayers={battingTeamPlayers}
          onSubmit={submitWicket}
          onClose={() => setShowWicketModal(false)}
          loading={actionLoading}
        />
      )}
    </div>
  );
}
