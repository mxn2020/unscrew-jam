import { boardAt, boards, texts } from "../game/config";
import { alivePlates, isBlocked } from "../game/rules";
import type { RunState } from "../game/types";
import { isMuted } from "../audio/tones";

let lastNote = "";
let hintTimer = 0;

/** par = the fewest possible moves (one per screw); Best starts there so it is always a number. */
export function par(): number {
  return boards().reduce((sum, b) => sum + b.screws.length, 0);
}

export function paintHud(state: RunState, note: string, started: boolean): void {
  const copy = texts();
  const board = boardAt(state.boardIndex);
  const plates = alivePlates(board, new Set(state.removed)).length;
  const run = state.phase === "win" ? state.totalMoves : state.totalMoves + state.moves;
  const best = state.best === null ? `${par()} (${copy.par})` : String(state.best);
  must("#top").innerHTML = `<strong>${copy.title}</strong><span class="pill">${copy.board} ${state.boardIndex + 1}/${boards().length} ${board.name}</span><span class="pill moves">${copy.moves} ${state.moves}/${board.budget}</span><span class="pill">${copy.run} ${run}</span><span class="pill">${copy.best} ${best}</span><span class="pill plates">${plates} plates</span><button type="button" id="mute" data-action="mute" aria-label="${copy.sound}">${isMuted() ? "\u{1F507}" : "\u{1F50A}"}</button><button type="button" class="alt" data-action="restart">${copy.restart}</button>`;
  const hint = must("#hint");
  if (note !== lastNote) {
    lastNote = note;
    hint.textContent = note;
    hint.classList.remove("quiet");
    window.clearTimeout(hintTimer);
    hintTimer = window.setTimeout(() => hint.classList.add("quiet"), 5000);
  }
  must("#bar").innerHTML = screwButtons(state);
  paintPanel(must("#panel"), state, started);
}

function screwButtons(state: RunState): string {
  const board = boardAt(state.boardIndex);
  const removed = new Set(state.removed);
  const parts: string[] = [];
  for (const screw of board.screws.slice().sort((a, b) => a.n - b.n)) {
    if (removed.has(screw.id)) {
      continue;
    }
    const kind = isBlocked(board, screw, removed) ? "blocked" : "free";
    parts.push(`<button type="button" class="${kind}" data-screw="${screw.id}">${kind === "blocked" ? "\u{1F512} " : ""}${screw.n}</button>`);
  }
  return parts.join("");
}

function paintPanel(panel: HTMLElement, state: RunState, started: boolean): void {
  const copy = texts();
  if (!started) {
    panel.hidden = false;
    panel.innerHTML = `<h2>${copy.readyTitle}</h2><ol><li>${copy.step1}</li><li>${copy.step2}</li><li>${copy.step3}</li></ol><button type="button" class="alt big" data-action="start">${copy.start}</button>`;
    return;
  }
  if (state.phase === "play") {
    panel.hidden = true;
    panel.innerHTML = "";
    return;
  }
  const board = boardAt(state.boardIndex);
  const win = state.phase === "win";
  const detail = win
    ? `${copy.run} ${state.totalMoves} · ${copy.best} ${state.best ?? par()}`
    : `${board.name}. ${copy.moves} ${state.moves}/${board.budget}.`;
  panel.hidden = false;
  panel.innerHTML = `<h2>${win ? copy.winTitle : copy.loseTitle}</h2><p>${detail}</p><button type="button" class="alt big" data-action="restart">${copy.restart}</button>`;
}

function must(id: string): HTMLElement {
  const node = document.querySelector(id);
  if (!(node instanceof HTMLElement)) {
    throw new Error(`Missing ${id}`);
  }
  return node;
}
