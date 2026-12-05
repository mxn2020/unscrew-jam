import boardsFile from "../../config/boards.json";
import textsFile from "../../config/texts_en.json";
import type { BoardDef, BoardsFile, ScrewDef, Texts } from "./types";

const file = boardsFile as BoardsFile;
const checked = check(file.boards);

export function boards(): BoardDef[] {
  return checked;
}

export function texts(): Texts {
  return textsFile as Texts;
}

export function boardAt(index: number): BoardDef {
  const board = checked[index];
  if (!board) {
    return checked[0];
  }
  return board;
}

function check(list: BoardDef[]): BoardDef[] {
  if (list.length < 1) {
    throw new Error("No boards");
  }
  for (const board of list) {
    checkBoard(board);
  }
  return list;
}

function checkBoard(board: BoardDef): void {
  for (const screw of board.screws) {
    const plate = board.plates.find((item) => item.id === screw.plateId);
    if (!plate || !plate.pins.includes(screw.id)) {
      throw new Error(`Bad pin ${screw.id}`);
    }
  }
  const seen = new Set<number>();
  for (const screw of board.screws) {
    if (seen.has(screw.n)) {
      throw new Error(`Duplicate screw ${screw.n}`);
    }
    seen.add(screw.n);
  }
}

export function screwByNumber(board: BoardDef, n: number): ScrewDef | null {
  const screw = board.screws.find((item) => item.n === n);
  if (!screw) {
    return null;
  }
  return screw;
}
