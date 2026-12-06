export const SAVE_VERSION = 1;

export interface ScrewDef {
  id: string;
  n: number;
  x: number;
  y: number;
  plateId: string;
}

export interface PlateDef {
  id: string;
  layer: number;
  x: number;
  y: number;
  w: number;
  h: number;
  tone: string;
  pins: string[];
}

export interface BoardDef {
  id: string;
  name: string;
  budget: number;
  plates: PlateDef[];
  screws: ScrewDef[];
}

export interface BoardsFile {
  boards: BoardDef[];
}

export interface Texts {
  hintFirst: string;
  hintFree: string;
  start: string;
  step1: string;
  step2: string;
  step3: string;
  sound: string;
  par: string;
  readyTitle: string;
  title: string;
  hintPlay: string;
  hintBlocked: string;
  hintFreed: string;
  hintUnscrewed: string;
  hintClear: string;
  winTitle: string;
  loseTitle: string;
  restart: string;
  moves: string;
  board: string;
  best: string;
  run: string;
}

export type Phase = "play" | "win" | "lose";

export interface RunState {
  version: number;
  boardIndex: number;
  removed: string[];
  moves: number;
  totalMoves: number;
  best: number | null;
  phase: Phase;
  freePass: number;
}
