// Main game loop for Regex Rain
export const STEP = 1000 / 60;

export function runGameLoop({
  spawn,
  moveDrops,
  resolveMatches,
  render,
}: {
  spawn: () => void;
  moveDrops: (dt: number) => void;
  resolveMatches: () => void;
  render: () => void;
}) {
  let acc = 0;
  let last = performance.now();
  let raf = 0;

  function frame(now: number) {
    acc += now - last;
    last = now;
    while (acc >= STEP) {
      spawn();
      moveDrops(STEP);
      resolveMatches();
      acc -= STEP;
    }
    render();
    raf = requestAnimationFrame(frame);
  }

  raf = requestAnimationFrame(frame);
  return () => cancelAnimationFrame(raf);
}
