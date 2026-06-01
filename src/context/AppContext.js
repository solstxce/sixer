import React, { createContext, useContext, useReducer, useMemo } from 'react';
import {
  createTeam, createPlayer, createMatch, createInnings,
  createBattingInnings, createBowlingInnings,
} from '../data/models';

const AppContext = createContext(null);

// ---------- Helpers ----------

function convertOversToBalls(overs) {
  const whole = Math.floor(overs);
  const part = Math.round((overs - whole) * 10);
  return whole * 6 + part;
}

function calcEconomy(runs, overs) {
  const balls = convertOversToBalls(overs);
  if (balls === 0) return '0.00';
  return ((runs / balls) * 6).toFixed(2);
}

// ---------- Seed Data ----------

const SEED_TEAMS = [
  { id: '1', name: 'Mumbai Titans', shortName: 'MT' },
  { id: '2', name: 'Chennai Royals', shortName: 'CR' },
];

const SEED_PLAYERS = [
  { id: '10', name: 'Virat Sharma', teamId: '1', battingStyle: 'right-handed', bowlingStyle: null },
  { id: '11', name: 'Rohit Singh', teamId: '1', battingStyle: 'left-handed', bowlingStyle: null },
  { id: '12', name: 'Jasprit Kumar', teamId: '1', battingStyle: 'right-handed', bowlingStyle: 'fast' },
  { id: '13', name: 'Surya Iyer', teamId: '1', battingStyle: 'right-handed', bowlingStyle: null },
  { id: '14', name: 'Hardik Patel', teamId: '1', battingStyle: 'left-handed', bowlingStyle: 'fast' },
  { id: '15', name: 'Ravi Jadeja', teamId: '1', battingStyle: 'left-handed', bowlingStyle: 'spin' },
  { id: '20', name: 'MS Dhoni', teamId: '2', battingStyle: 'right-handed', bowlingStyle: null },
  { id: '21', name: 'Ruturaj Gaikwad', teamId: '2', battingStyle: 'right-handed', bowlingStyle: null },
  { id: '22', name: 'Deepak Chahar', teamId: '2', battingStyle: 'right-handed', bowlingStyle: 'fast' },
  { id: '23', name: 'Moeen Ali', teamId: '2', battingStyle: 'left-handed', bowlingStyle: 'spin' },
  { id: '24', name: 'Ravindra Jadeja', teamId: '2', battingStyle: 'left-handed', bowlingStyle: 'spin' },
  { id: '25', name: 'Devon Conway', teamId: '2', battingStyle: 'left-handed', bowlingStyle: null },
];

const SEED_MATCHES = [
  {
    id: '101', date: '2026-03-15', location: 'Wankhede Stadium',
    teamAId: '1', teamBId: '2', teamAName: 'Mumbai Titans', teamBName: 'Chennai Royals',
    result: 'Mumbai Titans won by 4 wickets', status: 'completed',
  },
  {
    id: '102', date: '2026-03-20', location: 'Chepauk Stadium',
    teamAId: '2', teamBId: '1', teamAName: 'Chennai Royals', teamBName: 'Mumbai Titans',
    result: 'Chennai Royals won by 6 runs', status: 'completed',
  },
  {
    id: '103', date: '2026-03-25', location: 'Eden Gardens',
    teamAId: '1', teamBId: '2', teamAName: 'Mumbai Titans', teamBName: 'Chennai Royals',
    result: '', status: 'upcoming',
  },
];

const SEED_INNINGS = [
  {
    id: '1001', matchId: '101', battingTeamId: '2', bowlingTeamId: '1',
    battingTeamName: 'Chennai Royals', totalRuns: 178, totalWickets: 7, totalOvers: 20,
  },
  {
    id: '1002', matchId: '101', battingTeamId: '1', bowlingTeamId: '2',
    battingTeamName: 'Mumbai Titans', totalRuns: 182, totalWickets: 6, totalOvers: 19.3,
  },
  {
    id: '1003', matchId: '102', battingTeamId: '2', bowlingTeamId: '1',
    battingTeamName: 'Chennai Royals', totalRuns: 165, totalWickets: 5, totalOvers: 20,
  },
  {
    id: '1004', matchId: '102', battingTeamId: '1', bowlingTeamId: '2',
    battingTeamName: 'Mumbai Titans', totalRuns: 159, totalWickets: 8, totalOvers: 20,
  },
];

const SEED_BATTING = [
  // Match 101 - Chennai Royals innings
  { id: 'b1001', matchId: '101', inningsId: '1001', playerId: '25', playerName: 'Devon Conway', runs: 64, balls: 42, fours: 7, sixes: 3, dismissal: 'caught' },
  { id: 'b1002', matchId: '101', inningsId: '1001', playerId: '21', playerName: 'Ruturaj Gaikwad', runs: 38, balls: 28, fours: 4, sixes: 1, dismissal: 'bowled' },
  { id: 'b1003', matchId: '101', inningsId: '1001', playerId: '20', playerName: 'MS Dhoni', runs: 45, balls: 30, fours: 3, sixes: 3, dismissal: 'not out' },
  { id: 'b1004', matchId: '101', inningsId: '1001', playerId: '24', playerName: 'Ravindra Jadeja', runs: 22, balls: 16, fours: 2, sixes: 1, dismissal: 'run out' },
  // Match 101 - Mumbai Titans innings
  { id: 'b1010', matchId: '101', inningsId: '1002', playerId: '10', playerName: 'Virat Sharma', runs: 82, balls: 52, fours: 8, sixes: 4, dismissal: 'caught' },
  { id: 'b1011', matchId: '101', inningsId: '1002', playerId: '11', playerName: 'Rohit Singh', runs: 45, balls: 32, fours: 5, sixes: 2, dismissal: 'lbw' },
  { id: 'b1012', matchId: '101', inningsId: '1002', playerId: '13', playerName: 'Surya Iyer', runs: 34, balls: 22, fours: 3, sixes: 2, dismissal: 'not out' },
  // Match 102 - Chennai Royals innings
  { id: 'b1020', matchId: '102', inningsId: '1003', playerId: '25', playerName: 'Devon Conway', runs: 52, balls: 40, fours: 5, sixes: 2, dismissal: 'caught' },
  { id: 'b1021', matchId: '102', inningsId: '1003', playerId: '21', playerName: 'Ruturaj Gaikwad', runs: 71, balls: 48, fours: 8, sixes: 3, dismissal: 'not out' },
  { id: 'b1022', matchId: '102', inningsId: '1003', playerId: '20', playerName: 'MS Dhoni', runs: 28, balls: 22, fours: 2, sixes: 1, dismissal: 'not out' },
  // Match 102 - Mumbai Titans innings
  { id: 'b1030', matchId: '102', inningsId: '1004', playerId: '10', playerName: 'Virat Sharma', runs: 58, balls: 42, fours: 6, sixes: 2, dismissal: 'caught' },
  { id: 'b1031', matchId: '102', inningsId: '1004', playerId: '11', playerName: 'Rohit Singh', runs: 42, balls: 35, fours: 4, sixes: 1, dismissal: 'bowled' },
  { id: 'b1032', matchId: '102', inningsId: '1004', playerId: '14', playerName: 'Hardik Patel', runs: 31, balls: 22, fours: 2, sixes: 2, dismissal: 'not out' },
  { id: 'b1033', matchId: '102', inningsId: '1004', playerId: '13', playerName: 'Surya Iyer', runs: 18, balls: 15, fours: 2, sixes: 1, dismissal: 'run out' },
];

const SEED_BOWLING = [
  // Match 101 - Mumbai Titans bowling
  { id: 'w1001', matchId: '101', inningsId: '1001', playerId: '12', playerName: 'Jasprit Kumar', overs: 4, maidens: 0, runsConceded: 35, wickets: 2 },
  { id: 'w1002', matchId: '101', inningsId: '1001', playerId: '14', playerName: 'Hardik Patel', overs: 4, maidens: 0, runsConceded: 42, wickets: 1 },
  { id: 'w1003', matchId: '101', inningsId: '1001', playerId: '15', playerName: 'Ravi Jadeja', overs: 4, maidens: 0, runsConceded: 28, wickets: 1 },
  // Match 101 - Chennai Royals bowling
  { id: 'w1010', matchId: '101', inningsId: '1002', playerId: '22', playerName: 'Deepak Chahar', overs: 4, maidens: 0, runsConceded: 38, wickets: 2 },
  { id: 'w1011', matchId: '101', inningsId: '1002', playerId: '24', playerName: 'Ravindra Jadeja', overs: 3.3, maidens: 0, runsConceded: 32, wickets: 1 },
  // Match 102 - Chennai Royals bowling
  { id: 'w1020', matchId: '102', inningsId: '1004', playerId: '22', playerName: 'Deepak Chahar', overs: 4, maidens: 0, runsConceded: 30, wickets: 2 },
  { id: 'w1021', matchId: '102', inningsId: '1004', playerId: '24', playerName: 'Ravindra Jadeja', overs: 4, maidens: 0, runsConceded: 28, wickets: 1 },
  { id: 'w1022', matchId: '102', inningsId: '1004', playerId: '23', playerName: 'Moeen Ali', overs: 4, maidens: 0, runsConceded: 35, wickets: 2 },
  // Match 102 - Mumbai Titans bowling
  { id: 'w1030', matchId: '102', inningsId: '1003', playerId: '12', playerName: 'Jasprit Kumar', overs: 4, maidens: 0, runsConceded: 32, wickets: 1 },
  { id: 'w1031', matchId: '102', inningsId: '1003', playerId: '14', playerName: 'Hardik Patel', overs: 4, maidens: 0, runsConceded: 36, wickets: 1 },
  { id: 'w1032', matchId: '102', inningsId: '1003', playerId: '15', playerName: 'Ravi Jadeja', overs: 4, maidens: 0, runsConceded: 24, wickets: 1 },
];

// ---------- Initial State ----------

const initialState = {
  teams: SEED_TEAMS,
  players: SEED_PLAYERS,
  matches: SEED_MATCHES,
  innings: SEED_INNINGS,
  battingInnings: SEED_BATTING,
  bowlingInnings: SEED_BOWLING,
  firebaseConfigured: false,
  latestVersion: null,
};

// ---------- Reducer ----------

function appReducer(state, action) {
  switch (action.type) {
    // Teams
    case 'ADD_TEAM':
      return { ...state, teams: [...state.teams, action.payload] };
    case 'UPDATE_TEAM':
      return { ...state, teams: state.teams.map(t => t.id === action.payload.id ? { ...t, ...action.payload } : t) };
    case 'DELETE_TEAM':
      return { ...state, teams: state.teams.filter(t => t.id !== action.payload.id) };

    // Players
    case 'ADD_PLAYER':
      return { ...state, players: [...state.players, action.payload] };
    case 'UPDATE_PLAYER':
      return { ...state, players: state.players.map(p => p.id === action.payload.id ? { ...p, ...action.payload } : p) };
    case 'DELETE_PLAYER':
      return { ...state, players: state.players.filter(p => p.id !== action.payload.id) };

    // Matches
    case 'ADD_MATCH':
      return { ...state, matches: [...state.matches, action.payload] };
    case 'UPDATE_MATCH':
      return { ...state, matches: state.matches.map(m => m.id === action.payload.id ? { ...m, ...action.payload } : m) };
    case 'DELETE_MATCH': {
      const matchId = action.payload.id;
      return {
        ...state,
        matches: state.matches.filter(m => m.id !== matchId),
        innings: state.innings.filter(i => i.matchId !== matchId),
        battingInnings: state.battingInnings.filter(b => b.matchId !== matchId),
        bowlingInnings: state.bowlingInnings.filter(b => b.matchId !== matchId),
      };
    }

    // Innings
    case 'ADD_INNINGS':
      return { ...state, innings: [...state.innings, action.payload] };
    case 'UPDATE_INNINGS':
      return { ...state, innings: state.innings.map(i => i.id === action.payload.id ? { ...i, ...action.payload } : i) };

    // Batting Innings
    case 'ADD_BATTING':
      return { ...state, battingInnings: [...state.battingInnings, action.payload] };
    case 'UPDATE_BATTING':
      return { ...state, battingInnings: state.battingInnings.map(b => b.id === action.payload.id ? { ...b, ...action.payload } : b) };

    // Bowling Innings
    case 'ADD_BOWLING':
      return { ...state, bowlingInnings: [...state.bowlingInnings, action.payload] };
    case 'UPDATE_BOWLING':
      return { ...state, bowlingInnings: state.bowlingInnings.map(b => b.id === action.payload.id ? { ...b, ...action.payload } : b) };

    // App state
    case 'SET_FIREBASE_CONFIGURED':
      return { ...state, firebaseConfigured: action.payload };
    case 'SET_LATEST_VERSION':
      return { ...state, latestVersion: action.payload };
    case 'LOAD_STATE':
      return { ...state, ...action.payload };

    default:
      return state;
  }
}

// ---------- Provider ----------

export function AppProvider({ children }) {
  const [state, dispatch] = useReducer(appReducer, initialState);

  const value = useMemo(() => ({
    // State slices
    teams: state.teams,
    players: state.players,
    matches: state.matches,
    innings: state.innings,
    battingInnings: state.battingInnings,
    bowlingInnings: state.bowlingInnings,
    firebaseConfigured: state.firebaseConfigured,
    latestVersion: state.latestVersion,

    // Team actions
    addTeam: (data) => dispatch({ type: 'ADD_TEAM', payload: createTeam(data) }),
    updateTeam: (data) => dispatch({ type: 'UPDATE_TEAM', payload: data }),
    deleteTeam: (id) => dispatch({ type: 'DELETE_TEAM', payload: { id } }),

    // Player actions
    addPlayer: (data) => dispatch({ type: 'ADD_PLAYER', payload: createPlayer(data) }),
    updatePlayer: (data) => dispatch({ type: 'UPDATE_PLAYER', payload: data }),
    deletePlayer: (id) => dispatch({ type: 'DELETE_PLAYER', payload: { id } }),

    // Match actions
    addMatch: (data) => {
      const match = createMatch(data);
      dispatch({ type: 'ADD_MATCH', payload: match });
      return match;
    },
    updateMatch: (data) => dispatch({ type: 'UPDATE_MATCH', payload: data }),
    deleteMatch: (id) => dispatch({ type: 'DELETE_MATCH', payload: { id } }),

    // Innings actions
    addInnings: (data) => dispatch({ type: 'ADD_INNINGS', payload: createInnings(data) }),
    updateInnings: (data) => dispatch({ type: 'UPDATE_INNINGS', payload: data }),

    // Batting actions
    addBatting: (data) => dispatch({ type: 'ADD_BATTING', payload: createBattingInnings(data) }),
    updateBatting: (data) => dispatch({ type: 'UPDATE_BATTING', payload: data }),

    // Bowling actions
    addBowling: (data) => dispatch({ type: 'ADD_BOWLING', payload: createBowlingInnings(data) }),
    updateBowling: (data) => dispatch({ type: 'UPDATE_BOWLING', payload: data }),

    // App state
    setFirebaseConfigured: (val) => dispatch({ type: 'SET_FIREBASE_CONFIGURED', payload: val }),
    setLatestVersion: (ver) => dispatch({ type: 'SET_LATEST_VERSION', payload: ver }),

    // Load full state (e.g., from Firebase sync)
    loadState: (data) => dispatch({ type: 'LOAD_STATE', payload: data }),

    // Computed helpers
    getPlayerStats: (playerId) => {
      const playerBatting = state.battingInnings.filter(b => b.playerId === playerId);
      const playerBowling = state.bowlingInnings.filter(b => b.playerId === playerId);
      const totalRuns = playerBatting.reduce((sum, b) => sum + b.runs, 0);
      const totalBalls = playerBatting.reduce((sum, b) => sum + b.balls, 0);
      const totalFours = playerBatting.reduce((sum, b) => sum + b.fours, 0);
      const totalSixes = playerBatting.reduce((sum, b) => sum + b.sixes, 0);
      const dismissals = playerBatting.filter(b => b.dismissal !== 'not out' && b.dismissal !== 'did not bat');
      const totalWickets = playerBowling.reduce((sum, b) => sum + b.wickets, 0);
      const totalRunsConceded = playerBowling.reduce((sum, b) => sum + b.runsConceded, 0);
      const totalOversBowled = playerBowling.reduce((sum, b) => sum + b.overs, 0);
      const matchesPlayed = [...new Set(playerBatting.map(b => b.matchId))].length;

      return {
        matchesPlayed,
        totalRuns,
        totalBalls,
        totalFours,
        totalSixes,
        dismissals: dismissals.length,
        strikeRate: totalBalls > 0 ? ((totalRuns / totalBalls) * 100).toFixed(2) : '0.00',
        average: dismissals.length > 0 ? (totalRuns / dismissals.length).toFixed(2) : totalRuns.toFixed(2),
        highestScore: playerBatting.length > 0 ? Math.max(...playerBatting.map(b => b.runs)) : 0,
        totalWickets,
        totalRunsConceded,
        totalOversBowled,
        economy: calcEconomy(totalRunsConceded, totalOversBowled),
        bestBowling: playerBowling.length > 0 ? Math.max(...playerBowling.map(b => b.wickets)) : 0,
        battingEntries: playerBatting.sort((a, b) => a.matchId.localeCompare(b.matchId)),
        bowlingEntries: playerBowling.sort((a, b) => a.matchId.localeCompare(b.matchId)),
      };
    },

    getMatchSummary: (matchId) => {
      const match = state.matches.find(m => m.id === matchId);
      if (!match) return null;
      const matchInnings = state.innings.filter(i => i.matchId === matchId);
      const matchBatting = state.battingInnings.filter(b => b.matchId === matchId);
      const matchBowling = state.bowlingInnings.filter(b => b.matchId === matchId);
      return { match, innings: matchInnings, batting: matchBatting, bowling: matchBowling };
    },

    getDashboardStats: () => {
      const completedMatches = state.matches.filter(m => m.status === 'completed');
      const totalRuns = state.battingInnings.reduce((sum, b) => sum + b.runs, 0);
      const totalSixes = state.battingInnings.reduce((sum, b) => sum + b.sixes, 0);
      const totalFours = state.battingInnings.reduce((sum, b) => sum + b.fours, 0);
      const totalWickets = state.bowlingInnings.reduce((sum, b) => sum + b.wickets, 0);

      // Top batsmen by runs
      const batsmanMap = {};
      state.battingInnings.forEach(b => {
        if (!batsmanMap[b.playerId]) batsmanMap[b.playerId] = { playerId: b.playerId, name: b.playerName, runs: 0, balls: 0, sixes: 0, fours: 0, dismissals: 0, innings: 0 };
        batsmanMap[b.playerId].runs += b.runs;
        batsmanMap[b.playerId].balls += b.balls;
        batsmanMap[b.playerId].sixes += b.sixes;
        batsmanMap[b.playerId].fours += b.fours;
        batsmanMap[b.playerId].innings += 1;
        if (b.dismissal !== 'not out') batsmanMap[b.playerId].dismissals += 1;
      });
      const topBatsmen = Object.values(batsmanMap)
        .sort((a, b) => b.runs - a.runs)
        .slice(0, 5)
        .map(p => ({
          ...p,
          strikeRate: p.balls > 0 ? ((p.runs / p.balls) * 100).toFixed(1) : '0.0',
          average: p.dismissals > 0 ? (p.runs / p.dismissals).toFixed(1) : p.runs.toFixed(1),
        }));

      // Top bowlers by wickets
      const bowlerMap = {};
      state.bowlingInnings.forEach(b => {
        if (!bowlerMap[b.playerId]) bowlerMap[b.playerId] = { playerId: b.playerId, name: b.playerName, wickets: 0, runs: 0, overs: 0, maidens: 0 };
        bowlerMap[b.playerId].wickets += b.wickets;
        bowlerMap[b.playerId].runs += b.runsConceded;
        bowlerMap[b.playerId].overs += b.overs;
        bowlerMap[b.playerId].maidens += b.maidens;
      });
      const topBowlers = Object.values(bowlerMap)
        .sort((a, b) => b.wickets - a.wickets)
        .slice(0, 5)
        .map(p => ({
          ...p,
          economy: calcEconomy(p.runs, p.overs),
        }));

      return {
        totalMatches: state.matches.length,
        completedMatches: completedMatches.length,
        totalRuns,
        totalSixes,
        totalFours,
        totalWickets,
        topBatsmen,
        topBowlers,
        recentMatches: state.matches.filter(m => m.status === 'completed').sort((a, b) => b.date.localeCompare(a.date)).slice(0, 3),
      };
    },
  }), [state]);

  return (
    <AppContext.Provider value={value}>
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}

export default AppContext;
