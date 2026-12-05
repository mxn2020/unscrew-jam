export function bindInput(
  onScrew: (id: string) => void,
  onRestart: () => void,
  playing: () => boolean,
  screwIdForNumber: (n: number) => string | null,
): void {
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
  if (action instanceof Element && action.getAttribute("data-action") === "restart") {
    onRestart();
    return;
  }
  if (!playing()) {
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
  if (event.key === "Enter") {
    if (!playing()) {
      onRestart();
    }
    return;
  }
  if (!playing()) {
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
