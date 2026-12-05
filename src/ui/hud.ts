import { boardAt, boards, texts } from "../game/config";
import { alivePlates, isBlocked } from "../game/rules";
import type { RunState } from "../game/types";

export function paintHud(state: RunState, note: string): void {
  const copy = texts();
  const board = boardAt(state.boardIndex);
  const removed = new Set(state.removed);
  const plates = alivePlates(board, removed).length;
  const run = state.phase === "win" ? state.totalMoves : state.totalMoves + state.moves;
  const best = state.best === null ? "—" : String(state.best);
  const top = must("#top");
  const hint = must("#hint");
  const bar = must("#bar");
  const panel = must("#panel");
  top.innerHTML = `<strong>${copy.title}</strong><span>${copy.board} ${state.boardIndex + 1}/${boards().length} ${board.name}</span><span>${copy.moves} ${state.moves}/${board.budget}</span><span>${copy.run} ${run}</span><span>${copy.best} ${best}</span><span>${plates} plates</span><button type="button" class="alt" data-action="restart">${copy.restart}</button>`;
  hint.textContent = note;
  bar.innerHTML = screwButtons(state);
  paintPanel(panel, state);
}

function screwButtons(state: RunState): string {
  const board = boardAt(state.boardIndex);
  const removed = new Set(state.removed);
  const screws = board.screws.slice();
  screws.sort((a, b) => a.n - b.n);
  const parts: string[] = [];
  for (const screw of screws) {
    if (removed.has(screw.id)) {
      continue;
    }
    const blocked = isBlocked(board, screw, removed);
    const kind = blocked ? "blocked" : "free";
    parts.push(`<button type="button" class="${kind}" data-screw="${screw.id}">${screw.n}</button>`);
  }
  return parts.join("");
}

function paintPanel(panel: HTMLElement, state: RunState): void {
  if (state.phase === "play") {
    panel.hidden = true;
    panel.innerHTML = "";
    return;
  }
  const copy = texts();
  const board = boardAt(state.boardIndex);
  const title = state.phase === "win" ? copy.winTitle : copy.loseTitle;
  const detail = panelDetail(state, board.name, board.budget);
  panel.hidden = false;
  panel.innerHTML = `<h2>${title}</h2><p>${detail}</p><button type="button" class="alt" data-action="restart">${copy.restart}</button>`;
}

function panelDetail(state: RunState, name: string, budget: number): string {
  const copy = texts();
  if (state.phase === "win") {
    const best = state.best === null ? "—" : String(state.best);
    return `${copy.run} ${state.totalMoves}. ${copy.best} ${best}.`;
  }
  return `${name}. ${copy.moves} ${state.moves}/${budget}.`;
}

function must(id: string): HTMLElement {
  const node = document.querySelector(id);
  if (!(node instanceof HTMLElement)) {
    throw new Error(`Missing ${id}`);
  }
  return node;
}
