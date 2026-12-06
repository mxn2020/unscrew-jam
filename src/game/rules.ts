import { boardAt, boards } from "./config";
import type { BoardDef, PlateDef, RunState, ScrewDef } from "./types";

export type TurnNote = "blocked" | "freeblock" | "unscrewed" | "freed" | "clear" | "win" | "lose" | "ignore";

export interface Turn {
  state: RunState;
  note: TurnNote;
}

export function alivePlates(board: BoardDef, removed: ReadonlySet<string>): PlateDef[] {
  return board.plates.filter((plate) => plate.pins.some((id) => !removed.has(id)));
}

export function isBlocked(board: BoardDef, screw: ScrewDef, removed: ReadonlySet<string>): boolean {
  const layer = layerOf(board, screw);
  const plates = alivePlates(board, removed);
  for (const plate of plates) {
    if (plate.layer <= layer) {
      continue;
    }
    if (covers(plate, screw.x, screw.y)) {
      return true;
    }
  }
  return false;
}

export function tap(state: RunState, screwId: string): Turn {
  if (state.phase !== "play") {
    return { state, note: "ignore" };
  }
  const board = boardAt(state.boardIndex);
  const screw = board.screws.find((item) => item.id === screwId);
  if (!screw || state.removed.includes(screw.id)) {
    return { state, note: "ignore" };
  }
  const prior = new Set(state.removed);
  if (isBlocked(board, screw, prior)) {
    return finishBlocked(state, board);
  }
  return finishOpen(state, board, prior, screw.id);
}

function layerOf(board: BoardDef, screw: ScrewDef): number {
  const plate = board.plates.find((item) => item.id === screw.plateId);
  if (!plate) {
    return 0;
  }
  return plate.layer;
}

function covers(plate: PlateDef, x: number, y: number): boolean {
  const insideX = x >= plate.x && x <= plate.x + plate.w;
  const insideY = y >= plate.y && y <= plate.y + plate.h;
  return insideX && insideY;
}

function moved(state: RunState, removed: string[]): RunState {
  return {
    version: state.version,
    boardIndex: state.boardIndex,
    removed,
    moves: state.moves + 1,
    totalMoves: state.totalMoves,
    best: state.best,
    phase: state.phase,
    freePass: state.freePass,
  };
}

function finishBlocked(state: RunState, board: BoardDef): Turn {
  if (state.boardIndex === 0 && state.freePass > 0) {
    return { state: { ...state, freePass: state.freePass - 1 }, note: "freeblock" };
  }
  const spent = moved(state, [...state.removed]);
  if (spent.moves >= board.budget) {
    return { state: { ...spent, phase: "lose" }, note: "lose" };
  }
  return { state: spent, note: "blocked" };
}

function finishOpen(state: RunState, board: BoardDef, prior: Set<string>, screwId: string): Turn {
  const before = alivePlates(board, prior).map((plate) => plate.id);
  prior.add(screwId);
  const after = new Set(alivePlates(board, prior).map((plate) => plate.id));
  const freed = before.some((id) => !after.has(id));
  const cleared = board.screws.every((item) => prior.has(item.id));
  const spent = moved(state, [...prior]);
  if (!cleared) {
    return openStay(spent, board, freed);
  }
  return openClear(spent, state);
}

function openStay(spent: RunState, board: BoardDef, freed: boolean): Turn {
  if (spent.moves >= board.budget) {
    return { state: { ...spent, phase: "lose" }, note: "lose" };
  }
  if (freed) {
    return { state: spent, note: "freed" };
  }
  return { state: spent, note: "unscrewed" };
}

function openClear(spent: RunState, prev: RunState): Turn {
  const total = spent.totalMoves + spent.moves;
  const last = prev.boardIndex >= boards().length - 1;
  if (!last) {
    return {
      state: {
        ...spent,
        boardIndex: prev.boardIndex + 1,
        removed: [],
        moves: 0,
        totalMoves: total,
      },
      note: "clear",
    };
  }
  const best = prev.best === null ? total : Math.min(prev.best, total);
  return {
    state: {
      ...spent,
      totalMoves: total,
      best,
      phase: "win",
    },
    note: "win",
  };
}
