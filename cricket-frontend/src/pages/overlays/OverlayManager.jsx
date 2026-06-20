import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { getSocket } from '../../socket/socket';
import { matchAPI } from '../../api/match.api';

// Scoreboard Overlay Component
function ScoreboardOverlay({ match }) {
  if (!match) return null;
  
  const battingTeam = match.battingTeam === 'teamA' ? match.teamA : match.teamB;
  const bowlingTeam = match.battingTeam === 'teamA' ? match.teamB : match.teamA;
  const striker = battingTeam?.squad?.find(p => p.isStriking);
  const bowler = bowlingTeam?.squad?.find(p => p._id === match.activeBowlerId);
  
  return (
    <div className="fixed bottom-8 left-[120px] right-[120px] z-50">
      <div className="glass-panel h-[72px] rounded-2xl overflow-hidden flex items-center justify-between">
        <div className="flex items-center h-full px-6 bg-gradient-to-r from-sports-accent to-sports-neon">
          <div className="text-white font-bold text-2xl">{battingTeam?.shortName}</div>
          <div className="ml-4">
            <div className="text-3xl font-black text-white">{match.score?.runs || 0}/{match.score?.wickets || 0}</div>
            <div className="text-xs">{match.score?.overs || 0}.{match.score?.balls || 0} ov</div>
          </div>
        </div>
        <div className="flex items-center space-x-8 px-8">
          <div>
            <div className="font-bold">{striker?.name}</div>
            <div className="text-sm">{striker?.runs}({striker?.balls})</div>
          </div>
          <div className="text-gray-600">|</div>
          <div>
            <div className="font-bold">{bowler?.name}</div>
            <div className="text-sm">{bowler?.wickets}/{bowler?.runsConceded}</div>
          </div>
        </div>
      </div>
    </div>
  );
}

// Animation Overlay Component
function AnimationOverlay({ event }) {
  if (!event) return null;
  
  const getAnimationClass = () => {
    switch (event.type) {
      case 'four': return 'border-emerald-500 bg-emerald-950 text-emerald-400';
      case 'six': return 'border-amber-500 bg-amber-950 text-amber-400';
      case 'wicket': return 'border-red-500 bg-red-950 text-red-400';
      default: return 'border-sports-accent bg-sports-card';
    }
  };
  
  const getText = () => {
    switch (event.type) {
      case 'four': return 'FOUR!';
      case 'six': return 'SIX!';
      case 'wicket': return 'WICKET!';
      default: return event.type?.toUpperCase();
    }
  };
  
  return (
    <div className="fixed inset-0 flex items-center justify-center pointer-events-none z-50">
      <motion.div
        initial={{ scale: 0, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0, opacity: 0 }}
        className={`text-center p-12 rounded-2xl border-4 ${getAnimationClass()}`}
      >
        <div className="text-8xl font-display font-bold">{getText()}</div>
        {event.batsman && <div className="text-2xl mt-4">{event.batsman}</div>}
      </motion.div>
    </div>
  );
}

// Team Intro Overlay
function TeamIntroOverlay({ match }) {
  if (!match) return null;
  
  return (
    <div className="fixed inset-0 bg-sports-dark/95 flex flex-col justify-center items-center z-50">
      <div className="flex items-center justify-center space-x-20">
        <div className="text-center">
          <div className="w-32 h-32 rounded-full bg-gradient-to-br from-sports-accent to-sports-neon flex items-center justify-center text-4xl font-bold mb-4">
            {match.teamA?.shortName?.charAt(0)}
          </div>
          <div className="text-6xl font-display">{match.teamA?.shortName}</div>
          <div className="text-xl text-gray-400">{match.teamA?.name}</div>
        </div>
        <div className="text-4xl font-bold text-gray-600">VS</div>
        <div className="text-center">
          <div className="w-32 h-32 rounded-full bg-gradient-to-br from-sports-accent to-sports-neon flex items-center justify-center text-4xl font-bold mb-4">
            {match.teamB?.shortName?.charAt(0)}
          </div>
          <div className="text-6xl font-display">{match.teamB?.shortName}</div>
          <div className="text-xl text-gray-400">{match.teamB?.name}</div>
        </div>
      </div>
      <div className="mt-12 text-center">
        <div className="text-2xl font-display">{match.tournamentName}</div>
        <div className="text-gray-400 mt-2">{match.venue}</div>
      </div>
    </div>
  );
}

export default function OverlayManager() {
  const [searchParams] = useSearchParams();
  const type = searchParams.get('type') || 'scoreboard';
  const matchId = searchParams.get('matchId');
  
  const [match, setMatch] = useState(null);
  const [animationEvent, setAnimationEvent] = useState(null);
  const [showIntro, setShowIntro] = useState(true);
  
  useEffect(() => {
    if (matchId) {
      fetchMatch();
    }
    
    const socket = getSocket();
    socket.on('match:update', (data) => {
      if (data.matchId === matchId) {
        fetchMatch();
      }
    });
    
    socket.on('overlay:event', (event) => {
      setAnimationEvent(event);
      setTimeout(() => setAnimationEvent(null), 3000);
    });
    
    socket.on('overlay:teamIntro', () => {
      setShowIntro(true);
      setTimeout(() => setShowIntro(false), 8000);
    });
    
    return () => {
      socket.off('match:update');
      socket.off('overlay:event');
      socket.off('overlay:teamIntro');
    };
  }, [matchId]);
  
  const fetchMatch = async () => {
    try {
      const data = await matchAPI.getMatch(matchId);
      setMatch(data);
    } catch (error) {
      console.error('Failed to fetch match:', error);
    }
  };
  
  if (type === 'scoreboard') {
    return <ScoreboardOverlay match={match} />;
  }
  
  if (type === 'animations') {
    return <AnimationOverlay event={animationEvent} />;
  }
  
  if (type === 'team-intro') {
    return showIntro ? <TeamIntroOverlay match={match} /> : null;
  }
  
  return null;
}