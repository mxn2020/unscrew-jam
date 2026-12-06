import shell from "@geenius/shell";
import { nullAds } from "./ads/nullAds";
import { blip, suspendAudio, toggleMute } from "./audio/tones";
import { boardAt, screwByNumber, texts } from "./game/config";
import type { TurnNote } from "./game/rules";
import { tap } from "./game/rules";
import { fresh, loadRun, saveRun } from "./game/save";
import { initAnalytics, track } from "./platform/analytics";
import { paintBoard } from "./ui/draw";
import { paintHud } from "./ui/hud";
import { bindInput } from "./ui/input";

const stage = document.querySelector("#stage");
if (!(stage instanceof HTMLElement)) {
  throw new Error("Missing stage");
}

shell.init({ gameId: "unscrew-jam", version: "0.2.0" });
initAnalytics("0.2.0");
const ads = nullAds();
let state = loadRun();
let started = false;
let shake = "";
let note = firstNote();

function firstNote(): string {
  return state.boardIndex === 0 && state.moves === 0 ? texts().hintFirst : texts().hintPlay;
}

function render(): void {
  paintHud(state, note, started);
  paintBoard(stage as HTMLElement, state, shake);
}

function noteFor(kind: TurnNote): string {
  const copy = texts();
  const map: Record<TurnNote, string> = {
    blocked: copy.hintBlocked,
    freeblock: copy.hintFree,
    lose: copy.loseTitle,
    freed: copy.hintFreed,
    clear: `${copy.hintClear} ${boardAt(state.boardIndex).name}`,
    win: copy.winTitle,
    unscrewed: copy.hintUnscrewed,
    ignore: "",
  };
  return map[kind];
}

function onScrew(id: string): void {
  const before = state.boardIndex;
  const turn = tap(state, id);
  if (turn.note === "ignore") {
    return;
  }
  state = turn.state;
  note = noteFor(turn.note);
  shake = turn.note === "blocked" || turn.note === "freeblock" ? id : "";
  blip(turn.note === "blocked" || turn.note === "freeblock" ? 160 : 520, 0.12, 0.06);
  if (turn.note === "lose") {
    shell.gameplay.stop();
    track("level_fail", { level: before + 1, moves: state.moves });
  }
  if (turn.note === "clear" || turn.note === "win") {
    track("level_complete", { level: before + 1, run: state.totalMoves });
    if (turn.note === "clear") {
      track("level_start", { level: state.boardIndex + 1 });
    } else {
      shell.gameplay.stop();
      track("best_score", { value: state.best ?? 0 });
    }
  }
  saveRun(state);
  render();
}

function begin(): void {
  started = true;
  shell.gameplay.start();
  track("level_start", { level: state.boardIndex + 1 });
  render();
}

function onRestart(): void {
  state = fresh(state.best);
  note = firstNote();
  shake = "";
  started = true;
  saveRun(state);
  shell.gameplay.start();
  track("level_start", { level: 1, again: true });
  render();
}

function screwIdForNumber(n: number): string | null {
  const screw = screwByNumber(boardAt(state.boardIndex), n);
  return !screw || state.removed.includes(screw.id) ? null : screw.id;
}

bindInput(onScrew, onRestart, () => state.phase === "play", screwIdForNumber, { start: begin, mute: () => { toggleMute(); render(); } }, () => started);
window.addEventListener("blur", suspendAudio);
shell.onPause(suspendAudio);
void ads.showMidgame("boot");
shell.loading.done();
render();
