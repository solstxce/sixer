// Model factories with default values

let nextId = 100;

export function generateId() {
  return (nextId++).toString();
}

export function createTeam(overrides = {}) {
  return {
    id: generateId(),
    name: '',
    shortName: '',
    ...overrides,
  };
}

export function createPlayer(overrides = {}) {
  return {
    id: generateId(),
    name: '',
    teamId: null,
    battingStyle: 'right-handed', // right-handed | left-handed
    bowlingStyle: null, // fast | spin | null (if not a bowler)
    ...overrides,
  };
}

export function createMatch(overrides = {}) {
  return {
    id: generateId(),
    date: new Date().toISOString().split('T')[0],
    location: '',
    teamAId: null,
    teamBId: null,
    teamAName: '',
    teamBName: '',
    result: '', // e.g. "Team A won by 5 wickets"
    status: 'upcoming', // upcoming | live | completed
    ...overrides,
  };
}

export function createInnings(overrides = {}) {
  return {
    id: generateId(),
    matchId: null,
    battingTeamId: null,
    bowlingTeamId: null,
    battingTeamName: '',
    totalRuns: 0,
    totalWickets: 0,
    totalOvers: 0,
    byes: 0,
    legByes: 0,
    wides: 0,
    noBalls: 0,
    ...overrides,
  };
}

export function createBattingInnings(overrides = {}) {
  return {
    id: generateId(),
    matchId: null,
    inningsId: null,
    playerId: null,
    playerName: '',
    runs: 0,
    balls: 0,
    fours: 0,
    sixes: 0,
    dismissal: 'not out', // bowled | caught | lbw | run out | stumped | hit wicket | retired hurt | not out | did not bat
    ...overrides,
  };
}

export function createBowlingInnings(overrides = {}) {
  return {
    id: generateId(),
    matchId: null,
    inningsId: null,
    playerId: null,
    playerName: '',
    overs: 0,
    maidens: 0,
    runsConceded: 0,
    wickets: 0,
    wides: 0,
    noBalls: 0,
    ...overrides,
  };
}

// Computed stat helpers
export function calcStrikeRate(runs, balls) {
  if (!balls || balls === 0) return '0.00';
  return ((runs / balls) * 100).toFixed(2);
}

export function calcAverage(runs, dismissals) {
  if (!dismissals || dismissals === 0) return runs.toFixed(2);
  return (runs / dismissals).toFixed(2);
}

export function calcEconomy(runsConceded, overs) {
  if (!overs || overs === 0) return '0.00';
  return (runsConceded / overs).toFixed(2);
}
