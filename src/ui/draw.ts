import { boardAt } from "../game/config";
import { alivePlates, isBlocked } from "../game/rules";
import type { PlateDef, RunState, ScrewDef } from "../game/types";

/** Plates are opaque and drawn bottom to top, each with its own screws. A screw hidden under a higher plate shows as a padlock ghost on top of that plate. */
export function paintBoard(host: HTMLElement, state: RunState, shake: string): void {
  const board = boardAt(state.boardIndex);
  const removed = new Set(state.removed);
  const plates = alivePlates(board, removed);
  plates.sort((a, b) => a.layer - b.layer);
  const out: string[] = [`<svg viewBox="0 0 360 420" role="img" aria-label="${board.name}">`];
  out.push(`<rect class="bench" x="8" y="8" width="344" height="404" rx="18"></rect>`);
  for (const screw of board.screws) {
    if (removed.has(screw.id)) {
      out.push(`<circle class="hole" cx="${screw.x}" cy="${screw.y}" r="9"></circle>`);
    }
  }
  for (const plate of plates) {
    out.push(plateMarkup(plate));
    for (const screw of board.screws) {
      if (screw.plateId === plate.id && !removed.has(screw.id) && !isBlocked(board, screw, removed)) {
        out.push(screwMarkup(screw, false, ""));
      }
    }
  }
  for (const screw of board.screws) {
    if (!removed.has(screw.id) && isBlocked(board, screw, removed)) {
      out.push(screwMarkup(screw, true, screw.id === shake ? " shake" : ""));
    }
  }
  out.push(`</svg>`);
  host.innerHTML = out.join("");
}

function plateMarkup(plate: PlateDef): string {
  const body = `<rect x="${plate.x}" y="${plate.y}" width="${plate.w}" height="${plate.h}" rx="16"></rect>`;
  const inset = `<rect class="inset" x="${plate.x + 10}" y="${plate.y + 10}" width="${plate.w - 20}" height="${plate.h - 20}" rx="12"></rect>`;
  return `<g class="plate tone-${plate.tone}">${body}${inset}</g>`;
}

function screwMarkup(screw: ScrewDef, blocked: boolean, extra: string): string {
  const kind = blocked ? "blocked" : "free";
  const lock = blocked ? `<path class="lock" d="M-6 -9 v-4 a6 6 0 0 1 12 0 v4 M-8 -9 h16 v10 h-16 z"></path>` : "";
  const label = blocked ? `Screw ${screw.n} locked` : `Screw ${screw.n}`;
  const slot = blocked ? "" : `<rect class="slot" x="-12" y="-2" width="24" height="4" rx="1"></rect>`;
  const numY = blocked ? 12 : 5;
  return `<g transform="translate(${screw.x} ${screw.y})"><g class="screw ${kind}${extra}" data-screw="${screw.id}" role="button" aria-label="${label}"><circle class="hit" r="28"></circle><circle class="head" r="21"></circle>${slot}${lock}<text y="${blocked ? numY : 40}">${screw.n}</text></g></g>`;
}
