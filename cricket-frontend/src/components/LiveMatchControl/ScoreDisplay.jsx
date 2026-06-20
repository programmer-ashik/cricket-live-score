import { useState } from "react";
import { BattingBolling } from "./BattingBolling";
import { RecentBalls } from "./RecentBalls";

export const ScoreDisplay = ({
  match,
  battingTeam,
  bowlingTeam,
  currentScore,
  target,
  currentRunRate,
  requiredRunRate,
  oversLeft,
  isLive,
}) => {
  const [fullDetails, setFullDetails] = useState(false);

  const recentBalls =
    match?.recentBalls ||
    match?.balls?.slice(-8).map((b) => {
      if (b.isWicket) return "W";
      if (b.extraType === "wide")
        return b.extraRuns > 0 ? `WD+${b.extraRuns}` : "WD";
      if (b.extraType === "noball")
        return b.extraRuns > 0 ? `NB+${b.extraRuns}` : "NB";
      if (b.extraType === "bye") return `BY+${b.runs}`;
      if (b.extraType === "legbye") return `LB+${b.runs}`;
      if (b.runs === 4) return "4";
      if (b.runs === 6) return "6";
      return b.runs?.toString() || "0";
    }) ||
    [];

  // Get striker stats
  const strikerStats = match?.battingStats?.find(
    (stat) => stat.player === match?.striker?._id,
  );

  // Get non-striker stats
  const nonStrikerStats = match?.battingStats?.find(
    (stat) => stat.player === match?.nonStriker?._id,
  );

  // Get current bowler stats
  const bowlerStats = match?.bowlingStats?.find(
    (stat) => stat.player === match?.bowler?._id,
  );
  return (
    <div className='glass-card p-6'>
      {/* Main Score Section */}
      <div className='flex flex-col md:flex-row justify-between items-center gap-6'>
        {/* Batting Team */}
        <div className='text-center flex-1'>
          <p className='text-gray-400 text-sm mb-1'>{battingTeam?.name}</p>
          <p className='text-5xl md:text-6xl font-display font-bold text-sports-accent'>
            {currentScore.runs}/{currentScore.wickets}
          </p>
          <p className='text-gray-400 text-sm mt-1'>
            {currentScore.overs} overs
          </p>
        </div>

        {/* VS Divider */}
        <div className='text-2xl font-bold text-gray-600'>VS</div>

        {/* Bowling Team */}
        <div className='text-center flex-1'>
          <p className='text-gray-400 text-sm mb-1'>{bowlingTeam?.name}</p>
          {match?.innings?.current === 2 && target > 0 ? (
            <>
              <p className='text-3xl font-display text-yellow-500'>
                Target: {target}
              </p>
              <p className='text-sm text-gray-400 mt-1'>
                Need {Math.max(0, target - currentScore.runs)} runs in{" "}
                {Math.max(0, Math.floor(oversLeft * 6))} balls
              </p>
            </>
          ) : (
            <p className='text-gray-400 text-lg'>Yet to bat</p>
          )}
        </div>
      </div>

      {/* Run Rate Section */}
      <div className='flex justify-center space-x-6 text-sm text-gray-400 mt-4 pb-4 border-b border-sports-border'>
        <div>CRR: {currentRunRate}</div>
        {match?.innings?.current === 2 && target > 0 && (
          <div>RRR: {requiredRunRate}</div>
        )}
        <div>Overs Left: {oversLeft > 0 ? oversLeft.toFixed(1) : 0}</div>
      </div>

      {/* Current Players Stats Section */}
      {isLive && (
        <div className='grid grid-cols-1 md:grid-cols-3 gap-4 mt-4'>
          {/* Striker Section */}
          <div className='bg-sports-border/30 rounded-lg p-3'>
            <div className='flex justify-between items-center mb-2'>
              <span className='text-xs text-gray-400'>Striker</span>
              <span className='text-xs text-yellow-500 bg-yellow-500/20 px-2 py-0.5 rounded'>
                On Strike
              </span>
            </div>
            <p className='font-bold text-lg'>
              {match?.striker?.name || "Not set"}
            </p>
            <div className='flex items-center gap-3 mt-1'>
              <span className='text-xl font-bold text-yellow-500'>
                {strikerStats?.runs || 0}*
              </span>
              <span className='text-sm text-gray-400'>
                {strikerStats?.balls || 0} balls
              </span>
              <span className='text-sm text-green-400'>
                SR: {strikerStats?.strikeRate || 0}
              </span>
            </div>
            <div className='flex gap-3 mt-1 text-xs text-gray-500'>
              <span>4s: {strikerStats?.fours || 0}</span>
              <span>6s: {strikerStats?.sixes || 0}</span>
            </div>
          </div>

          {/* Non-Striker Section */}
          <div className='bg-sports-border/30 rounded-lg p-3'>
            <div className='flex justify-between items-center mb-2'>
              <span className='text-xs text-gray-400'>Non-Striker</span>
            </div>
            <p className='font-bold text-lg'>
              {match?.nonStriker?.name || "Not set"}
            </p>
            <div className='flex items-center gap-3 mt-1'>
              <span className='text-xl font-bold text-yellow-500'>
                {nonStrikerStats?.runs || 0}
              </span>
              <span className='text-sm text-gray-400'>
                {nonStrikerStats?.balls || 0} balls
              </span>
              <span className='text-sm text-green-400'>
                SR: {nonStrikerStats?.strikeRate || 0}
              </span>
            </div>
            <div className='flex gap-3 mt-1 text-xs text-gray-500'>
              <span>4s: {nonStrikerStats?.fours || 0}</span>
              <span>6s: {nonStrikerStats?.sixes || 0}</span>
            </div>
          </div>

          {/* Bowler Section */}
          <div className='bg-sports-border/30 rounded-lg p-3'>
            <div className='flex justify-between items-center mb-2'>
              <span className='text-xs text-gray-400'>Bowler</span>
              <span className='text-xs text-blue-500 bg-blue-500/20 px-2 py-0.5 rounded'>
                Current
              </span>
            </div>
            <p className='font-bold text-lg'>
              {match?.bowler?.name || "Not set"}
            </p>
            <div className='grid grid-cols-3 gap-2 mt-1 text-center'>
              <div>
                <p className='text-xs text-gray-400'>Overs</p>
                <p className='font-bold'>
                  {bowlerStats?.overs?.toFixed(1) || 0}
                </p>
              </div>
              <div>
                <p className='text-xs text-gray-400'>Runs</p>
                <p className='font-bold text-red-400'>
                  {bowlerStats?.runsGiven || 0}
                </p>
              </div>
              <div>
                <p className='text-xs text-gray-400'>Wkts</p>
                <p className='font-bold text-green-400'>
                  {bowlerStats?.wickets || 0}
                </p>
              </div>
            </div>
            <div className='flex justify-between mt-2 text-xs'>
              <span className='text-gray-400'>
                Econ: {bowlerStats?.economy || 0}
              </span>
              <span className='text-gray-400'>
                Dots: {bowlerStats?.dots || 0}
              </span>
            </div>
          </div>
        </div>
      )}

      {/* Recent Balls Section */}
      <div className='mt-4'>
        <RecentBalls balls={recentBalls} />
      </div>

      {/* View Full Scorecard Button */}
      <div className='mt-4 text-center'>
        <button
          onClick={() => setFullDetails(!fullDetails)}
          className='text-sm text-sports-accent hover:text-sports-accent/80 transition-colors flex items-center justify-center gap-2 mx-auto'
        >
          {fullDetails ? "▲ Hide Full Scorecard" : "▼ View Full Scorecard"}
          <span className='text-xs'>
            ({match?.battingStats?.length || 0} batters |{" "}
            {match?.bowlingStats?.length || 0} bowlers)
          </span>
        </button>
      </div>

      {/* Full Scorecard Modal/Collapsible Section */}
      {fullDetails && (
        <div className='mt-4 pt-4 border-t border-sports-border'>
          <BattingBolling
            match={match}
            battingTeam={battingTeam}
            bowlingTeam={bowlingTeam}
          />
        </div>
      )}
    </div>
  );
};
