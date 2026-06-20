import { FiUsers, FiUser, FiTarget } from "react-icons/fi";
import { useState, useEffect, useRef } from "react";
import { SearchableSelect } from "../common/SearchableSelect";

export const PlayerControls = ({
  battingTeamPlayers,
  bowlingTeamPlayers,
  match,
  isLive,
  onUpdatePlayer,
}) => {
  const [strikerId, setStrikerId] = useState("");
  const [nonStrikerId, setNonStrikerId] = useState("");
  const [bowlerId, setBowlerId] = useState("");

  const isMounted = useRef(true);
  const isUpdating = useRef(false);

  useEffect(() => {
    isMounted.current = true;
    return () => {
      isMounted.current = false;
    };
  }, []);

  // Update local state when match data changes
  useEffect(() => {
    if (isUpdating.current) return;

    const timeoutId = setTimeout(() => {
      if (isMounted.current) {
        if (match?.striker) {
          const strikerValue = match.striker._id || match.striker;
          setStrikerId(strikerValue);
        }
        if (match?.nonStriker) {
          const nonStrikerValue = match.nonStriker._id || match.nonStriker;
          setNonStrikerId(nonStrikerValue);
        }
        if (match?.bowler) {
          const bowlerValue = match.bowler._id || match.bowler;
          setBowlerId(bowlerValue);
        }
      }
    }, 0);

    return () => clearTimeout(timeoutId);
  }, [match?.striker, match?.nonStriker, match?.bowler]);

  const handlePlayerUpdate = (role, value) => {
    if (!value) return;

    if (role === "striker") setStrikerId(value);
    if (role === "nonStriker") setNonStrikerId(value);
    if (role === "bowler") setBowlerId(value);

    isUpdating.current = true;
    onUpdatePlayer(role, value);

    setTimeout(() => {
      isUpdating.current = false;
    }, 100);
  };

  const battingPlayers = Array.isArray(battingTeamPlayers)
    ? battingTeamPlayers
    : [];
  const bowlingPlayers = Array.isArray(bowlingTeamPlayers)
    ? bowlingTeamPlayers
    : [];

  // Custom renderer for batting players (shows runs/strike rate if available)
  const renderBattingOption = (player) => {
    const playerStats = match?.battingStats?.find(
      (stat) => stat.player?._id === (player._id || player.id),
    );

    return (
      <div className='flex items-center justify-between w-full'>
        <div className='flex items-center gap-3'>
          {player.jerseyNumber && (
            <span className='w-8 h-8 rounded-full bg-sports-accent/20 text-sports-accent flex items-center justify-center text-xs font-bold'>
              #{player.jerseyNumber}
            </span>
          )}
          <div>
            <p className='font-medium text-white'>{player.name}</p>
            <p className='text-xs text-gray-400'>
              {player.role || "Player"} | {player.battingStyle || "N/A"}
            </p>
          </div>
        </div>
        {playerStats && playerStats.runs > 0 && (
          <div className='text-right'>
            <p className='text-sm text-yellow-500 font-bold'>
              {playerStats.runs}*
            </p>
            <p className='text-xs text-gray-400'>
              SR: {playerStats.strikeRate || 0}
            </p>
          </div>
        )}
      </div>
    );
  };

  // Custom renderer for bowling players (shows wickets/economy if available)
  const renderBowlingOption = (player) => {
    const playerStats = match?.bowlingStats?.find(
      (stat) => stat.player?._id === (player._id || player.id),
    );

    return (
      <div className='flex items-center justify-between w-full'>
        <div className='flex items-center gap-3'>
          {player.jerseyNumber && (
            <span className='w-8 h-8 rounded-full bg-sports-accent/20 text-sports-accent flex items-center justify-center text-xs font-bold'>
              #{player.jerseyNumber}
            </span>
          )}
          <div>
            <p className='font-medium text-white'>{player.name}</p>
            <p className='text-xs text-gray-400'>
              {player.role || "Bowler"} | {player.bowlingStyle || "N/A"}
            </p>
          </div>
        </div>
        {playerStats && playerStats.wickets > 0 && (
          <div className='text-right'>
            <p className='text-sm text-green-500 font-bold'>
              {playerStats.wickets}/{playerStats.runsGiven}
            </p>
            <p className='text-xs text-gray-400'>
              Econ: {playerStats.economy || 0}
            </p>
          </div>
        )}
      </div>
    );
  };

  return (
    <div className='glass-card p-6'>
      <h3 className='font-bold mb-4 flex items-center gap-2'>
        <FiUsers size={16} />
        Player Controls
      </h3>

      <div className='space-y-4'>
        {/* Striker Selection */}
        <SearchableSelect
          label='Striker (Batting) ⭐'
          options={battingPlayers}
          value={strikerId}
          onChange={(e) => handlePlayerUpdate("striker", e.target.value)}
          placeholder='Search or select striker...'
          disabled={!isLive || battingPlayers.length === 0}
          icon={<FiUser size={16} />}
          renderOption={renderBattingOption}
        />

        {/* Non-Striker Selection */}
        <SearchableSelect
          label='Non-Striker (Batting)'
          options={battingPlayers}
          value={nonStrikerId}
          onChange={(e) => handlePlayerUpdate("nonStriker", e.target.value)}
          placeholder='Search or select non-striker...'
          disabled={!isLive || battingPlayers.length === 0}
          icon={<FiUser size={16} />}
          renderOption={renderBattingOption}
        />

        {/* Bowler Selection */}
        <SearchableSelect
          label='Bowler (Bowling) 🎯'
          options={bowlingPlayers}
          value={bowlerId}
          onChange={(e) => handlePlayerUpdate("bowler", e.target.value)}
          placeholder='Search or select bowler...'
          disabled={!isLive || bowlingPlayers.length === 0}
          icon={<FiTarget size={16} />}
          renderOption={renderBowlingOption}
        />

        {/* Status Messages */}
        {!isLive && (
          <p className='text-xs text-yellow-500 mt-4 p-2 bg-yellow-900/20 rounded-lg'>
            ⚠️ Player controls are disabled until match is LIVE
          </p>
        )}

        {battingPlayers.length === 0 && (
          <p className='text-xs text-orange-500 mt-2 p-2 bg-orange-900/20 rounded-lg'>
            ⚠️ No players found in batting team. Check team setup.
          </p>
        )}

        {bowlingPlayers.length === 0 && (
          <p className='text-xs text-orange-500 mt-2 p-2 bg-orange-900/20 rounded-lg'>
            ⚠️ No players found in bowling team. Check team setup.
          </p>
        )}
      </div>
    </div>
  );
};
