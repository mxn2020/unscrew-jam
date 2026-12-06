let ctx: AudioContext | null = null;
let muted = localStorage.getItem("unscrew-jam-mute") === "1";

export function isMuted(): boolean {
  return muted;
}

export function toggleMute(): void {
  muted = !muted;
  localStorage.setItem("unscrew-jam-mute", muted ? "1" : "0");
}

export function suspendAudio(): void {
  if (ctx && ctx.state === "running") {
    void ctx.suspend();
  }
}

export function blip(freq: number, dur: number, gain: number): void {
  const Ctx = window.AudioContext;
  if (muted || !Ctx) {
    return;
  }
  ctx = ctx ?? new Ctx();
  if (ctx.state === "suspended") {
    void ctx.resume();
  }
  const osc = ctx.createOscillator();
  const amp = ctx.createGain();
  osc.type = "triangle";
  osc.frequency.value = freq;
  osc.connect(amp);
  amp.connect(ctx.destination);
  const now = ctx.currentTime;
  amp.gain.setValueAtTime(gain, now);
  amp.gain.exponentialRampToValueAtTime(0.0001, now + dur);
  osc.start(now);
  osc.stop(now + dur);
}
