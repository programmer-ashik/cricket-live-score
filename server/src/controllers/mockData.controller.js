// In-memory data store
let tournaments = [
  {
    _id: "1",
    name: "ICC Champions Trophy 2025",
    season: "2025",
    format: "ODI",
    status: "ongoing",
    teams: [],
    matches: [],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    _id: "2",
    name: "T20 World Cup 2025",
    season: "2025",
    format: "T20",
    status: "upcoming",
    teams: [],
    matches: [],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
];

let teams = [
  {
    _id: "team_1",
    name: "India",
    shortName: "IND",
    logo: "",
    captain: { name: "Rohit Sharma" },
    players: [],
    matchesPlayed: 0,
    createdAt: new Date().toISOString(),
  },
  {
    _id: "team_2",
    name: "Australia",
    shortName: "AUS",
    logo: "",
    captain: { name: "Pat Cummins" },
    players: [],
    matchesPlayed: 0,
    createdAt: new Date().toISOString(),
  },
  {
    _id: "team_3",
    name: "England",
    shortName: "ENG",
    logo: "",
    captain: { name: "Jos Buttler" },
    players: [],
    matchesPlayed: 0,
    createdAt: new Date().toISOString(),
  },
  {
    _id: "team_4",
    name: "New Zealand",
    shortName: "NZ",
    logo: "",
    captain: { name: "Kane Williamson" },
    players: [],
    matchesPlayed: 0,
    createdAt: new Date().toISOString(),
  },
];

let players = [
  {
    _id: "player_1",
    name: "Rohit Sharma",
    role: "Batsman",
    battingStyle: "Right-handed",
    bowlingStyle: "Right-arm off-spin",
    jerseyNumber: 45,
    teamId: "team_1",
    createdAt: new Date().toISOString(),
  },
  {
    _id: "player_2",
    name: "Virat Kohli",
    role: "Batsman",
    battingStyle: "Right-handed",
    bowlingStyle: "Right-arm medium",
    jerseyNumber: 18,
    teamId: "team_1",
    createdAt: new Date().toISOString(),
  },
  {
    _id: "player_3",
    name: "Pat Cummins",
    role: "Bowler",
    battingStyle: "Right-handed",
    bowlingStyle: "Right-arm fast",
    jerseyNumber: 30,
    teamId: "team_2",
    createdAt: new Date().toISOString(),
  },
  {
    _id: "player_4",
    name: "Travis Head",
    role: "Batsman",
    battingStyle: "Left-handed",
    bowlingStyle: "Right-arm off-spin",
    jerseyNumber: 62,
    teamId: "team_2",
    createdAt: new Date().toISOString(),
  },
];

let matches = [
  {
    _id: "match_1",
    tournamentName: "ICC Champions Trophy 2025",
    teamA: { name: "India", shortName: "IND", logo: "" },
    teamB: { name: "Australia", shortName: "AUS", logo: "" },
    status: "LIVE",
    totalOvers: 20,
    score: {
      runs: 156,
      wickets: 4,
      overs: "15.3",
      extras: { wides: 2, noBalls: 0, byes: 1 },
    },
    innings: { current: 1, max: 2, target: 0 },
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
];

// Tournament Controllers
export const getTournaments = (req, res) => {
  res.status(200).json({
    success: true,
    data: tournaments,
    message: "Tournaments fetched successfully",
  });
};

export const createTournament = (req, res) => {
  const { name, season, format, status } = req.body;

  if (!name) {
    return res.status(400).json({
      success: false,
      message: "Tournament name is required",
    });
  }

  const newTournament = {
    _id: Date.now().toString(),
    name,
    season: season || "2025",
    format: format || "T20",
    status: status || "upcoming",
    teams: [],
    matches: [],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  tournaments.push(newTournament);

  res.status(201).json({
    success: true,
    data: newTournament,
    message: "Tournament created successfully",
  });
};

export const getTournament = (req, res) => {
  const { id } = req.params;
  const tournament = tournaments.find((t) => t._id === id);

  if (!tournament) {
    return res.status(404).json({
      success: false,
      message: "Tournament not found",
    });
  }

  res.status(200).json({
    success: true,
    data: tournament,
    message: "Tournament fetched successfully",
  });
};

export const updateTournament = (req, res) => {
  const { id } = req.params;
  const updates = req.body;
  const index = tournaments.findIndex((t) => t._id === id);

  if (index === -1) {
    return res.status(404).json({
      success: false,
      message: "Tournament not found",
    });
  }

  tournaments[index] = {
    ...tournaments[index],
    ...updates,
    updatedAt: new Date().toISOString(),
  };

  res.status(200).json({
    success: true,
    data: tournaments[index],
    message: "Tournament updated successfully",
  });
};

export const deleteTournament = (req, res) => {
  const { id } = req.params;
  const index = tournaments.findIndex((t) => t._id === id);

  if (index === -1) {
    return res.status(404).json({
      success: false,
      message: "Tournament not found",
    });
  }

  tournaments.splice(index, 1);

  res.status(200).json({
    success: true,
    message: "Tournament deleted successfully",
  });
};

export const getPointsTable = (req, res) => {
  const { id } = req.params;
  const tournament = tournaments.find((t) => t._id === id);

  if (!tournament) {
    return res.status(404).json({
      success: false,
      message: "Tournament not found",
    });
  }

  // Mock points table data
  const pointsTable = [
    {
      teamName: "India",
      played: 3,
      won: 2,
      lost: 1,
      nr: 0,
      points: 4,
      nrr: "+1.25",
    },
    {
      teamName: "Australia",
      played: 3,
      won: 2,
      lost: 1,
      nr: 0,
      points: 4,
      nrr: "+0.95",
    },
    {
      teamName: "England",
      played: 2,
      won: 1,
      lost: 1,
      nr: 0,
      points: 2,
      nrr: "+0.35",
    },
    {
      teamName: "New Zealand",
      played: 2,
      won: 0,
      lost: 2,
      nr: 0,
      points: 0,
      nrr: "-0.85",
    },
  ];

  res.status(200).json({
    success: true,
    data: pointsTable,
    message: "Points table fetched successfully",
  });
};

export const addTeamToTournament = (req, res) => {
  const { id } = req.params;
  const { teamId } = req.body;
  const tournament = tournaments.find((t) => t._id === id);

  if (!tournament) {
    return res.status(404).json({
      success: false,
      message: "Tournament not found",
    });
  }

  if (!tournament.teams.includes(teamId)) {
    tournament.teams.push(teamId);
  }

  res.status(200).json({
    success: true,
    data: tournament,
    message: "Team added to tournament",
  });
};

export const addMatchToTournament = (req, res) => {
  const { id } = req.params;
  const { matchId } = req.body;
  const tournament = tournaments.find((t) => t._id === id);

  if (!tournament) {
    return res.status(404).json({
      success: false,
      message: "Tournament not found",
    });
  }

  if (!tournament.matches.includes(matchId)) {
    tournament.matches.push(matchId);
  }

  res.status(200).json({
    success: true,
    data: tournament,
    message: "Match added to tournament",
  });
};

// Team Controllers
export const getTeams = (req, res) => {
  res.status(200).json({
    success: true,
    data: teams,
    message: "Teams fetched successfully",
  });
};

export const createTeam = (req, res) => {
  const { name, shortName, logo } = req.body;

  if (!name || !shortName) {
    return res.status(400).json({
      success: false,
      message: "Team name and short name are required",
    });
  }

  const newTeam = {
    _id: Date.now().toString(),
    name,
    shortName: shortName.toUpperCase(),
    logo: logo || "",
    captain: null,
    players: [],
    matchesPlayed: 0,
    createdAt: new Date().toISOString(),
  };

  teams.push(newTeam);

  res.status(201).json({
    success: true,
    data: newTeam,
    message: "Team created successfully",
  });
};

// Player Controllers
export const getPlayers = (req, res) => {
  res.status(200).json({
    success: true,
    data: players,
    message: "Players fetched successfully",
  });
};

export const createPlayer = (req, res) => {
  const { name, role, battingStyle, bowlingStyle, jerseyNumber, teamId } =
    req.body;

  if (!name || !role) {
    return res.status(400).json({
      success: false,
      message: "Player name and role are required",
    });
  }

  const newPlayer = {
    _id: Date.now().toString(),
    name,
    role,
    battingStyle: battingStyle || "Right-handed",
    bowlingStyle: bowlingStyle || "Right-arm fast",
    jerseyNumber: jerseyNumber || 0,
    teamId: teamId || null,
    createdAt: new Date().toISOString(),
  };

  players.push(newPlayer);

  res.status(201).json({
    success: true,
    data: newPlayer,
    message: "Player created successfully",
  });
};

// Match Controllers
export const getMatches = (req, res) => {
  res.status(200).json({
    success: true,
    data: matches,
    message: "Matches fetched successfully",
  });
};

export const createMatch = (req, res) => {
  const { tournamentName, teamA, teamB, totalOvers } = req.body;

  if (!tournamentName || !teamA?.name || !teamB?.name || !totalOvers) {
    return res.status(400).json({
      success: false,
      message: "All match details are required",
    });
  }

  const newMatch = {
    _id: Date.now().toString(),
    tournamentName,
    teamA: {
      name: teamA.name,
      shortName: teamA.shortName || teamA.name.slice(0, 3).toUpperCase(),
      logo: teamA.logo || "",
    },
    teamB: {
      name: teamB.name,
      shortName: teamB.shortName || teamB.name.slice(0, 3).toUpperCase(),
      logo: teamB.logo || "",
    },
    status: "UPCOMING",
    totalOvers,
    score: {
      runs: 0,
      wickets: 0,
      overs: "0.0",
      extras: { wides: 0, noBalls: 0, byes: 0 },
    },
    innings: { current: 1, max: 2, target: 0 },
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  matches.push(newMatch);

  res.status(201).json({
    success: true,
    data: newMatch,
    message: "Match created successfully",
  });
};

export const getMatch = (req, res) => {
  const { id } = req.params;
  const match = matches.find((m) => m._id === id);

  if (!match) {
    return res.status(404).json({
      success: false,
      message: "Match not found",
    });
  }

  // Calculate current run rate
  const [overs, balls] = match.score.overs.split(".").map(Number);
  const totalOvers = overs + (balls || 0) / 6;
  const currentRunRate =
    totalOvers > 0 ? (match.score.runs / totalOvers).toFixed(2) : "0.00";

  res.status(200).json({
    success: true,
    data: { ...match, currentRunRate },
    message: "Match fetched successfully",
  });
};
