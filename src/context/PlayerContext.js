import React, { createContext, useContext, useReducer, useMemo } from 'react';

const PlayerContext = createContext(null);

const SEED_PLAYERS = [
  { id: '1', name: 'Virat Kohli', runs: 741, ballsFaced: 495, fours: 68, sixes: 22 },
  { id: '2', name: 'KL Rahul', runs: 670, ballsFaced: 480, fours: 59, sixes: 28 },
  { id: '3', name: 'Shubman Gill', runs: 890, ballsFaced: 580, fours: 92, sixes: 33 },
  { id: '4', name: 'Suryakumar Yadav', runs: 605, ballsFaced: 345, fours: 65, sixes: 28 },
  { id: '5', name: 'Ruturaj Gaikwad', runs: 590, ballsFaced: 420, fours: 52, sixes: 18 },
  { id: '6', name: 'Jos Buttler', runs: 715, ballsFaced: 450, fours: 72, sixes: 35 },
  { id: '7', name: 'David Warner', runs: 515, ballsFaced: 370, fours: 50, sixes: 24 },
  { id: '8', name: 'Faf du Plessis', runs: 630, ballsFaced: 440, fours: 58, sixes: 26 },
];

function playerReducer(state, action) {
  switch (action.type) {
    case 'ADD_PLAYER': {
      const newPlayer = {
        ...action.payload,
        id: Date.now().toString(),
      };
      return { ...state, players: [...state.players, newPlayer] };
    }
    case 'UPDATE_PLAYER': {
      const updatedPlayers = state.players.map((p) =>
        p.id === action.payload.id ? { ...p, ...action.payload } : p
      );
      return { ...state, players: updatedPlayers };
    }
    case 'DELETE_PLAYER': {
      const filtered = state.players.filter((p) => p.id !== action.payload.id);
      return { ...state, players: filtered };
    }
    case 'SET_SORT': {
      return { ...state, sortBy: action.payload.sortBy };
    }
    default:
      return state;
  }
}

export function PlayerProvider({ children }) {
  const [state, dispatch] = useReducer(playerReducer, {
    players: SEED_PLAYERS,
    sortBy: 'strikeRate', // 'strikeRate' | 'sixes' | 'fours' | 'runs'
  });

  const value = useMemo(() => ({
    players: state.players,
    sortBy: state.sortBy,

    addPlayer: (player) =>
      dispatch({ type: 'ADD_PLAYER', payload: player }),

    updatePlayer: (player) =>
      dispatch({ type: 'UPDATE_PLAYER', payload: player }),

    deletePlayer: (id) =>
      dispatch({ type: 'DELETE_PLAYER', payload: { id } }),

    setSortBy: (sortBy) =>
      dispatch({ type: 'SET_SORT', payload: { sortBy } }),

    getSortedPlayers: () => {
      const sorted = [...state.players];
      switch (state.sortBy) {
        case 'sixes':
          return sorted.sort((a, b) => b.sixes - a.sixes);
        case 'fours':
          return sorted.sort((a, b) => b.fours - a.fours);
        case 'runs':
          return sorted.sort((a, b) => b.runs - a.runs);
        case 'strikeRate':
        default:
          return sorted.sort((a, b) => {
            const srA = a.ballsFaced > 0 ? (a.runs / a.ballsFaced) * 100 : 0;
            const srB = b.ballsFaced > 0 ? (b.runs / b.ballsFaced) * 100 : 0;
            return srB - srA;
          });
      }
    },

    getStats: () => {
      const totalRuns = state.players.reduce((sum, p) => sum + p.runs, 0);
      const totalBalls = state.players.reduce((sum, p) => sum + p.ballsFaced, 0);
      const totalFours = state.players.reduce((sum, p) => sum + p.fours, 0);
      const totalSixes = state.players.reduce((sum, p) => sum + p.sixes, 0);
      return {
        totalRuns,
        totalBalls,
        totalFours,
        totalSixes,
        totalPlayers: state.players.length,
        overallStrikeRate: totalBalls > 0 ? ((totalRuns / totalBalls) * 100).toFixed(1) : '0.0',
      };
    },
  }), [state.players, state.sortBy]);

  return (
    <PlayerContext.Provider value={value}>
      {children}
    </PlayerContext.Provider>
  );
}

export function usePlayers() {
  const ctx = useContext(PlayerContext);
  if (!ctx) {
    throw new Error('usePlayers must be used within a PlayerProvider');
  }
  return ctx;
}

export default PlayerContext;
