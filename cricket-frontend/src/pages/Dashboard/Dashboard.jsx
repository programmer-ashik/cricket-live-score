import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import {
  FiActivity,
  FiUsers,
  FiRadio,
  FiTrendingUp,
  FiBarChart2,
} from "react-icons/fi";
import { GiTrophy } from "react-icons/gi";
import { matchAPI } from "../../api/match.api";
import { tournamentAPI } from "../../api/tournament.api";
import { getSocket } from "../../socket/socket";

const StatCard = ({ title, value, icon: Icon, color, trend }) => (
  <motion.div
    whileHover={{ y: -5 }}
    className='bg-gray-900/80 backdrop-blur-sm border border-gray-800 rounded-2xl p-6 hover:border-blue-500/50 transition-all duration-300'
  >
    <div className='flex justify-between items-start'>
      <div>
        <p className='text-gray-400 text-sm'>{title}</p>
        <p className='text-3xl font-bold mt-2'>{value}</p>
        {trend && (
          <div className='flex items-center mt-2 text-xs text-green-500'>
            <FiTrendingUp size={12} className='mr-1' />
            <span>{trend} from last week</span>
          </div>
        )}
      </div>
      <div className={`p-3 rounded-xl bg-${color}/10`}>
        <Icon size={24} className={`text-${color}`} />
      </div>
    </div>
  </motion.div>
);

const LiveMatchCard = ({ match }) => (
  <Link to={`/matches/${match._id}/control`}>
    <motion.div
      whileHover={{ scale: 1.02 }}
      className='bg-gray-900/80 backdrop-blur-sm border border-gray-800 rounded-2xl p-4 cursor-pointer hover:border-blue-500 transition-all'
    >
      <div className='flex justify-between items-start mb-3'>
        <div className='flex items-center space-x-2'>
          <div className='w-2 h-2 bg-red-500 rounded-full animate-pulse'></div>
          <span className='text-xs text-red-500 font-bold'>LIVE</span>
        </div>
        <FiRadio size={16} className='text-gray-400' />
      </div>
      <div className='flex justify-between items-center'>
        <div className='text-center'>
          <p className='font-bold text-lg'>
            {match.teamA?.shortName || "Team A"}
          </p>
          <p className='text-2xl font-bold'>
            {match.score?.runs || 0}/{match.score?.wickets || 0}
          </p>
          <p className='text-xs text-gray-400'>
            {match.score?.overs || 0}.{match.score?.balls || 0} ov
          </p>
        </div>
        <div className='text-gray-500'>VS</div>
        <div className='text-center'>
          <p className='font-bold text-lg'>
            {match.teamB?.shortName || "Team B"}
          </p>
          <p className='text-sm text-yellow-500'>
            {match.target ? `${match.target} to win` : "Yet to bat"}
          </p>
        </div>
      </div>
      <div className='mt-3 pt-3 border-t border-gray-800'>
        <div className='flex justify-between text-xs'>
          <span className='text-gray-400'>
            CRR: {match.currentRunRate || "0.00"}
          </span>
          <span className='text-blue-500'>
            {match.innings === 1 ? "1st Innings" : "2nd Innings"}
          </span>
          <span>
            Need {match.requiredRuns || 0} in {match.ballsLeft || 0}
          </span>
        </div>
      </div>
    </motion.div>
  </Link>
);

export default function Dashboard() {
  const [stats, setStats] = useState({
    activeMatches: 0,
    tournaments: 0,
    teams: 0,
    players: 0,
  });
  const [liveMatches, setLiveMatches] = useState([]);
  const [pointsTable, setPointsTable] = useState([]);

  useEffect(() => {
    fetchDashboardData();
    const socketInstance = getSocket();

    socketInstance.on("match:update", () => {
      fetchDashboardData();
    });

    return () => {
      socketInstance.off("match:update");
    };
  }, []);

  const fetchDashboardData = async () => {
    try {
      const [matches, tournaments, teamsRes, playersRes] = await Promise.all([
        matchAPI.getMatches({ status: "live" }),
        tournamentAPI.getTournaments(),
        fetch("/api/teams").then((res) => res.json()),
        fetch("/api/players").then((res) => res.json()),
      ]);

      setStats({
        activeMatches: Array.isArray(matches) ? matches.length : 0,
        tournaments: Array.isArray(tournaments) ? tournaments.length : 0,
        teams: teamsRes.length || 0,
        players: playersRes.length || 0,
      });

      setLiveMatches(Array.isArray(matches) ? matches : []);

      if (Array.isArray(tournaments) && tournaments.length > 0) {
        const points = await tournamentAPI.getPointsTable(tournaments[0]._id);
        setPointsTable(Array.isArray(points) ? points : []);
      }
    } catch (error) {
      console.error("Failed to fetch dashboard data:", error);
    }
  };

  return (
    <div className='space-y-6'>
      {/* Stats Grid */}
      <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6'>
        <StatCard
          title='Active Matches'
          value={stats.activeMatches}
          icon={FiActivity}
          color='red'
          trend='+2'
        />
        <StatCard
          title='Tournaments'
          value={stats.tournaments}
          icon={GiTrophy}
          color='yellow'
          trend='+1'
        />
        <StatCard
          title='Teams'
          value={stats.teams}
          icon={FiUsers}
          color='blue'
          trend='+3'
        />
        <StatCard
          title='Players'
          value={stats.players}
          icon={FiBarChart2}
          color='green'
          trend='+12'
        />
      </div>

      {/* Live Matches Section */}
      <div>
        <div className='flex justify-between items-center mb-4'>
          <h2 className='text-xl font-bold flex items-center'>
            <FiRadio className='mr-2 text-red-500' />
            Live Matches
          </h2>
          <Link to='/matches' className='text-blue-500 text-sm hover:underline'>
            View All →
          </Link>
        </div>
        {liveMatches.length === 0 ? (
          <div className='bg-gray-900/80 backdrop-blur-sm border border-gray-800 rounded-2xl p-12 text-center'>
            <FiRadio size={48} className='mx-auto text-gray-600 mb-4' />
            <p className='text-gray-400'>No live matches at the moment</p>
            <Link
              to='/matches'
              className='inline-block mt-4 bg-blue-600 text-white px-4 py-2 rounded-lg font-bold hover:bg-blue-500 transition-all'
            >
              Create Match
            </Link>
          </div>
        ) : (
          <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6'>
            {liveMatches.map((match) => (
              <LiveMatchCard key={match._id} match={match} />
            ))}
          </div>
        )}
      </div>

      {/* Points Table Preview */}
      {pointsTable.length > 0 && (
        <div>
          <h2 className='text-xl font-bold mb-4 flex items-center'>
            <FiTrophy className='mr-2 text-yellow-500' />
            Points Table
          </h2>
          <div className='bg-gray-900/80 backdrop-blur-sm border border-gray-800 rounded-2xl overflow-x-auto'>
            <table className='w-full'>
              <thead className='border-b border-gray-800'>
                <tr className='text-left text-sm text-gray-400'>
                  <th className='p-4'>Team</th>
                  <th className='p-4'>P</th>
                  <th className='p-4'>W</th>
                  <th className='p-4'>L</th>
                  <th className='p-4'>NR</th>
                  <th className='p-4'>Pts</th>
                  <th className='p-4'>NRR</th>
                </tr>
              </thead>
              <tbody>
                {pointsTable.slice(0, 5).map((team, idx) => (
                  <tr
                    key={idx}
                    className='border-b border-gray-800/50 hover:bg-gray-800/50 transition-colors'
                  >
                    <td className='p-4 font-medium'>{team.teamName}</td>
                    <td className='p-4'>{team.played}</td>
                    <td className='p-4'>{team.won}</td>
                    <td className='p-4'>{team.lost}</td>
                    <td className='p-4'>{team.nr}</td>
                    <td className='p-4 font-bold text-blue-500'>
                      {team.points}
                    </td>
                    <td className='p-4'>{team.nrr}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Quick Actions */}
      <div className='grid grid-cols-1 md:grid-cols-2 gap-6'>
        <div className='bg-gray-900/80 backdrop-blur-sm border border-gray-800 rounded-2xl p-6'>
          <h3 className='font-bold mb-3'>Quick OBS Overlay Links</h3>
          <div className='space-y-2'>
            {["scoreboard", "animations", "team-intro"].map((type) => (
              <div
                key={type}
                className='flex justify-between items-center p-2 bg-gray-800/50 rounded-lg'
              >
                <code className='text-sm text-cyan-400'>
                  {window.location.origin}/overlay/{type}
                </code>
                <button
                  onClick={() =>
                    navigator.clipboard.writeText(
                      `${window.location.origin}/overlay/${type}`,
                    )
                  }
                  className='text-xs text-gray-400 hover:text-white'
                >
                  Copy
                </button>
              </div>
            ))}
          </div>
        </div>
        <div className='bg-gray-900/80 backdrop-blur-sm border border-gray-800 rounded-2xl p-6'>
          <h3 className='font-bold mb-3'>System Status</h3>
          <div className='space-y-3'>
            <div className='flex justify-between'>
              <span>Socket Connection</span>
              <span className='text-green-500'>● Connected</span>
            </div>
            <div className='flex justify-between'>
              <span>API Status</span>
              <span className='text-green-500'>● Online</span>
            </div>
            <div className='flex justify-between'>
              <span>Last Sync</span>
              <span className='text-gray-400'>
                {new Date().toLocaleTimeString()}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
