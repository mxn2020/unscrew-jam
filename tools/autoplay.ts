// Headless auto-play: npm run sim. Bots clear the boards with different slip rates (tapping a locked screw by mistake) and report the win rate. Not part of the build.
import { boardAt, boards } from "../src/game/config";
import { isBlocked, tap } from "../src/game/rules";
import { fresh } from "../src/game/save";

let seed = 9;
const rnd = (): number => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };

/** slip: chance per tap to hit a random screw instead of looking for a free one. */
function play(slip: number): { won: boolean; moves: number } {
  let st = fresh(null);
  for (let guard = 0; guard < 200 && st.phase === "play"; guard += 1) {
    const board = boardAt(st.boardIndex);
    const removed = new Set(st.removed);
    const left = board.screws.filter((s) => !removed.has(s.id));
    const free = left.filter((s) => !isBlocked(board, s, removed));
    const pick = rnd() < slip ? left[Math.floor(rnd() * left.length)] : free[0];
    if (!pick) break;
    st = tap(st, pick.id).state;
  }
  return { won: st.phase === "win", moves: st.totalMoves };
}

console.log(`boards: ${boards().map((b) => `${b.name} ${b.screws.length} screws / ${b.budget} moves`).join(", ")}`);
for (const [name, slip] of [["careful", 0], ["average", 0.15], ["rushed", 0.3], ["random tapper", 1]] as const) {
  const rs = Array.from({ length: 500 }, () => play(slip));
  const w = rs.filter((r) => r.won);
  console.log(`${name.padEnd(14)} clears all boards: ${Math.round((w.length / rs.length) * 100)}%  avg moves when it wins: ${w.length ? (w.reduce((a, r) => a + r.moves, 0) / w.length).toFixed(1) : "-"}`);
}
