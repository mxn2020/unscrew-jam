import { boardAt, boards } from "./config";
import type { Phase, RunState } from "./types";
import { SAVE_VERSION } from "./types";

const KEY = "unscrew-jam";

export function fresh(best: number | null): RunState {
  return {
    version: SAVE_VERSION,
    boardIndex: 0,
    removed: [],
    moves: 0,
    totalMoves: 0,
    best,
    phase: "play",
    freePass: 1,
  };
}

export function loadRun(): RunState {
  const parsed = read();
  if (!parsed) {
    return fresh(null);
  }
  return parsed;
}

export function saveRun(state: RunState): void {
  localStorage.setItem(KEY, JSON.stringify(state));
}

function read(): RunState | null {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) {
      return null;
    }
    const data = JSON.parse(raw) as Partial<RunState>;
    return migrate(data);
  } catch {
    return null;
  }
}

export function migrate(data: Partial<RunState>): RunState | null {
  if (data.version !== SAVE_VERSION) {
    return null;
  }
  if (!Array.isArray(data.removed)) {
    return null;
  }
  if (!isPhase(data.phase)) {
    return null;
  }
  const index = data.boardIndex;
  if (typeof index !== "number" || index < 0 || index >= boards().length) {
    return null;
  }
  if (typeof data.moves !== "number" || typeof data.totalMoves !== "number") {
    return null;
  }
  const best = typeof data.best === "number" ? data.best : null;
  const removed = data.removed.filter((id) => typeof id === "string");
  const known = new Set(boardAt(index).screws.map((screw) => screw.id));
  const kept = removed.filter((id) => known.has(id));
  return {
    version: SAVE_VERSION,
    boardIndex: index,
    removed: kept,
    moves: data.moves,
    totalMoves: data.totalMoves,
    best,
    phase: data.phase,
    freePass: typeof data.freePass === "number" ? data.freePass : 0,
  };
}

function isPhase(value: Phase | undefined): value is Phase {
  return value === "play" || value === "win" || value === "lose";
}
