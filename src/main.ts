import { nullAds } from "./ads/nullAds";
import { boardAt, screwByNumber, texts } from "./game/config";
import type { TurnNote } from "./game/rules";
import { tap } from "./game/rules";
import { fresh, loadRun, saveRun } from "./game/save";
import type { RunState } from "./game/types";
import { paintBoard } from "./ui/draw";
import { paintHud } from "./ui/hud";
import { bindInput } from "./ui/input";

const stageQuery = document.querySelector("#stage");
if (!(stageQuery instanceof HTMLElement)) {
  throw new Error("Missing stage");
}
const stage = stageQuery;

const ads = nullAds();
let state = loadRun();
let note = texts().hintPlay;

function render(): void {
  paintHud(state, note);
  paintBoard(stage, state);
}

function noteFor(kind: TurnNote, current: RunState): string {
  const copy = texts();
  if (kind === "blocked") {
    return copy.hintBlocked;
  }
  if (kind === "lose") {
    return copy.loseTitle;
  }
  if (kind === "freed") {
    return copy.hintFreed;
  }
  if (kind === "clear") {
    return `${copy.hintClear} ${boardAt(current.boardIndex).name}`;
  }
  if (kind === "win") {
    return copy.winTitle;
  }
  return copy.hintUnscrewed;
}

function onScrew(id: string): void {
  const turn = tap(state, id);
  if (turn.note === "ignore") {
    return;
  }
  state = turn.state;
  note = noteFor(turn.note, state);
  saveRun(state);
  render();
}

function onRestart(): void {
  state = fresh(state.best);
  note = texts().hintPlay;
  saveRun(state);
  render();
}

function screwIdForNumber(n: number): string | null {
  const screw = screwByNumber(boardAt(state.boardIndex), n);
  if (!screw || state.removed.includes(screw.id)) {
    return null;
  }
  return screw.id;
}

bindInput(onScrew, onRestart, () => state.phase === "play", screwIdForNumber);
void ads.showMidgame("boot");
render();
