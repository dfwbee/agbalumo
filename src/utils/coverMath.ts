// Measured coverage curve for the 970ms panel wipe
const COVER_TABLE: ReadonlyArray<readonly [number, number]> = [
  [0, 0],
  [0.031, 0.006],
  [0.134, 0.012],
  [0.206, 0.023],
  [0.278, 0.047],
  [0.34, 0.07],
  [0.412, 0.105],
  [0.485, 0.158],
  [0.546, 0.246],
  [0.583, 0.55],
  [0.62, 0.825],
  [0.69, 0.9],
  [0.79, 0.94],
  [0.85, 0.956],
  [0.93, 0.975],
  [1, 1],
];

export function coverProgress(t: number): number {
  if (t <= 0) return 0;
  if (t >= 1) return 1;

  for (let i = 0; i < COVER_TABLE.length - 1; i++) {
    const [t0, c0] = COVER_TABLE[i];
    const [t1, c1] = COVER_TABLE[i + 1];
    if (t >= t0 && t <= t1) {
      const k = (t - t0) / (t1 - t0);
      const smooth = 3 * k * k - 2 * k * k * k;
      return c0 + (c1 - c0) * smooth;
    }
  }
  return 1;
}

export function easeOutQuad(x: number): number {
  const clamped = Math.max(0, Math.min(1, x));
  return 1 - (1 - clamped) * (1 - clamped);
}

export interface WordLayoutResult {
  fontSizeDesignPx: number;
  letterSpacingEm: number;
  topDesignPx: number;
}

let measureCanvas: HTMLCanvasElement | null = null;

function measureInkWidthAt100(
  word: string,
  letterSpacingEm: number
): number {
  if (typeof document === 'undefined') {
    return word.length * 64;
  }
  if (!measureCanvas) {
    measureCanvas = document.createElement('canvas');
  }
  const ctx = measureCanvas.getContext('2d');
  if (!ctx) {
    return word.length * 64;
  }

  ctx.font = '700 100px "Poppins", system-ui, sans-serif';

  // Apply letterSpacing if supported by browser Canvas2D, otherwise add manually
  const hasNativeLetterSpacing = 'letterSpacing' in ctx;
  if (hasNativeLetterSpacing) {
    (ctx as CanvasRenderingContext2D & { letterSpacing: string }).letterSpacing =
      `${letterSpacingEm}em`;
  }

  const metrics = ctx.measureText(word);
  const bboxWidth =
    typeof metrics.actualBoundingBoxLeft === 'number' &&
    typeof metrics.actualBoundingBoxRight === 'number'
      ? metrics.actualBoundingBoxLeft + metrics.actualBoundingBoxRight
      : metrics.width;

  if (hasNativeLetterSpacing) {
    return bboxWidth;
  }

  const extraTracking = (word.length - 1) * letterSpacingEm * 100;
  return bboxWidth + extraTracking;
}

export function computeWordLayout(
  word: string,
  isMobile: boolean,
  viewportWidth: number,
  u: number
): WordLayoutResult {
  const defaultSize = 445;
  const defaultTracking = 0.005;
  const tightTracking = -0.035;

  const ink100Default = measureInkWidthAt100(word, defaultTracking);
  const ink445Default = ink100Default * (defaultSize / 100);

  let fontSize = defaultSize;
  let letterSpacingEm = defaultTracking;

  if (isMobile) {
    const visibleWidth = Math.min(1440, viewportWidth / Math.max(u, 0.01)) * 0.92;
    if (ink445Default > visibleWidth) {
      letterSpacingEm = tightTracking;
      const ink100Tight = measureInkWidthAt100(word, tightTracking);
      fontSize = Math.min(defaultSize, (visibleWidth / ink100Tight) * 100);
    }
  } else {
    if (ink445Default > 1330) {
      letterSpacingEm = tightTracking;
      const ink100Tight = measureInkWidthAt100(word, tightTracking);
      fontSize = Math.min(defaultSize, (1400 / ink100Tight) * 100);
    }
  }

  // Keep every word centred on the same cap line:
  // baseline = 403.5 + 0.698 * F / 2; top = baseline - 0.85 * F
  const baseline = 403.5 + (0.698 * fontSize) / 2;
  const top = baseline - 0.85 * fontSize;

  return {
    fontSizeDesignPx: fontSize,
    letterSpacingEm,
    topDesignPx: top,
  };
}
