/** Sheet reveal from finger delta. Safe to call from a Reanimated worklet. */

function clamp01(value: number): number {
  "worklet";
  if (value <= 0) {
    return 0;
  }
  if (value >= 1) {
    return 1;
  }
  return value;
}

export function applyChapterNavDelta(input: {
  top: number;
  bottom: number;
  atTop: boolean;
  atBottom: boolean;
  previousEnabled: boolean;
  nextEnabled: boolean;
  dty: number;
  revealPx: number;
}): { top: number; bottom: number } {
  "worklet";
  const { top, bottom, atTop, atBottom, previousEnabled, nextEnabled, dty, revealPx } = input;
  if (revealPx <= 0 || dty === 0) {
    return { top, bottom };
  }

  const pullingPrevious = top > 0 || (atTop && previousEnabled && dty > 0);
  if (pullingPrevious) {
    return { top: clamp01(top + dty / revealPx), bottom: 0 };
  }

  const pullingNext = bottom > 0 || (atBottom && nextEnabled && dty < 0);
  if (pullingNext) {
    return { top: 0, bottom: clamp01(bottom - dty / revealPx) };
  }

  return { top, bottom };
}
