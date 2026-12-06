export interface Hooks {
  start: () => void;
  mute: () => void;
}

let hooks: Hooks = { start: () => {}, mute: () => {} };
let started = (): boolean => true;

export function bindInput(
  onScrew: (id: string) => void,
  onRestart: () => void,
  playing: () => boolean,
  screwIdForNumber: (n: number) => string | null,
  extra: Hooks,
  isStarted: () => boolean,
): void {
  hooks = extra;
  started = isStarted;
  document.addEventListener("click", (event) => {
    onClick(event, onScrew, onRestart, playing);
  });
  document.addEventListener("keydown", (event) => {
    onKey(event, onScrew, onRestart, playing, screwIdForNumber);
  });
}

function onClick(
  event: Event,
  onScrew: (id: string) => void,
  onRestart: () => void,
  playing: () => boolean,
): void {
  const target = event.target;
  if (!(target instanceof Element)) {
    return;
  }
  const action = target.closest("[data-action]");
  const kind = action instanceof Element ? action.getAttribute("data-action") : null;
  if (kind === "restart") {
    onRestart();
    return;
  }
  if (kind === "start") {
    hooks.start();
    return;
  }
  if (kind === "mute") {
    hooks.mute();
    return;
  }
  if (!playing() || !started()) {
    return;
  }
  const screw = target.closest("[data-screw]");
  if (!(screw instanceof Element)) {
    return;
  }
  const id = screw.getAttribute("data-screw");
  if (!id) {
    return;
  }
  onScrew(id);
}

function onKey(
  event: KeyboardEvent,
  onScrew: (id: string) => void,
  onRestart: () => void,
  playing: () => boolean,
  screwIdForNumber: (n: number) => string | null,
): void {
  if (event.repeat) {
    return;
  }
  if (event.key === "Enter" || event.key === " ") {
    if (!started()) {
      event.preventDefault();
      hooks.start();
    } else if (!playing()) {
      onRestart();
    }
    return;
  }
  if (!playing() || !started()) {
    return;
  }
  const n = fromKey(event.code);
  if (n === null) {
    return;
  }
  const id = screwIdForNumber(n);
  if (!id) {
    return;
  }
  event.preventDefault();
  onScrew(id);
}

function fromKey(code: string): number | null {
  if (code.startsWith("Digit")) {
    return Number(code.slice(5));
  }
  if (code.startsWith("Numpad")) {
    return Number(code.slice(6));
  }
  return null;
}
