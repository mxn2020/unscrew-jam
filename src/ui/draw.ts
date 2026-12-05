import { boardAt } from "../game/config";
import { alivePlates, isBlocked } from "../game/rules";
import type { PlateDef, RunState, ScrewDef } from "../game/types";

export function paintBoard(host: HTMLElement, state: RunState): void {
  const board = boardAt(state.boardIndex);
  const removed = new Set(state.removed);
  const plates = alivePlates(board, removed);
  plates.sort((a, b) => a.layer - b.layer);
  const chunks: string[] = [];
  chunks.push(`<svg viewBox="0 0 360 420" role="img" aria-label="${board.name}">`);
  chunks.push(`<rect class="bench" x="8" y="8" width="344" height="404" rx="18"></rect>`);
  for (const screw of board.screws) {
    if (removed.has(screw.id) || !isBlocked(board, screw, removed)) {
      continue;
    }
    chunks.push(screwMarkup(screw, true));
  }
  for (const plate of plates) {
    chunks.push(plateMarkup(plate));
  }
  for (const screw of board.screws) {
    if (!removed.has(screw.id)) {
      continue;
    }
    chunks.push(`<circle class="hole" cx="${screw.x}" cy="${screw.y}" r="9"></circle>`);
  }
  for (const screw of board.screws) {
    if (removed.has(screw.id) || isBlocked(board, screw, removed)) {
      continue;
    }
    chunks.push(screwMarkup(screw, false));
  }
  chunks.push(`</svg>`);
  host.innerHTML = chunks.join("");
}

function plateMarkup(plate: PlateDef): string {
  const x = plate.x + 10;
  const y = plate.y + 10;
  const w = plate.w - 20;
  const h = plate.h - 20;
  const body = `<rect x="${plate.x}" y="${plate.y}" width="${plate.w}" height="${plate.h}" rx="16"></rect>`;
  const inset = `<rect class="inset" x="${x}" y="${y}" width="${w}" height="${h}" rx="12"></rect>`;
  return `<g class="plate tone-${plate.tone}">${body}${inset}</g>`;
}

function screwMarkup(screw: ScrewDef, blocked: boolean): string {
  const kind = blocked ? "blocked" : "free";
  const lock = blocked ? `<rect class="lock" x="-3" y="-8" width="6" height="11" rx="1"></rect>` : "";
  const label = blocked ? `Screw ${screw.n} blocked` : `Screw ${screw.n}`;
  return `<g class="screw ${kind}" data-screw="${screw.id}" transform="translate(${screw.x} ${screw.y})" role="button" aria-label="${label}"><circle class="hit" r="26"></circle><circle class="head" r="20"></circle><rect class="slot" x="-9" y="-2.5" width="18" height="5" rx="1"></rect>${lock}<text y="34">${screw.n}</text></g>`;
}
