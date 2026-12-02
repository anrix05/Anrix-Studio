export const STORY_PHASES = {
  heroFadeEnd: 0.06,
  scatterStart: 0.004,
  scatterEnd: 0.085,
  stageLabelStart: 0.05,
  stageLabelEnd: 0.075,
  stageRevealTrigger: 0.078,
  pileStart: 0.21,
  pileEnd: 0.31,
  wheelFanStart: 0.31,
  wheelFanEnd: 0.41,
  wheelTurnStart: 0.41,
  wheelTurnEnd: 0.57,
  holdEnd: 0.62,
  panelStart: 0.62,
  panelEnd: 0.74,
  deviceYawStart: 0.74,
  deviceYawEnd: 0.88,
  zoomStart: 0.88,
  zoomEnd: 0.97,
  headerDarkThreshold: 0.94,
} as const;

export const LOAD_TIMINGS = {
  logoStart: 0.15,
  logoEnd: 0.35,
  navBaseStart: 0.2,
  navBaseEnd: 0.42,
  navStep: 0.03,
  ctaStart: 0.23,
  ctaEnd: 0.42,
  heroTextStart: 0.3,
  heroTextEnd: 0.7,
  cursorFlyStart: 0.33,
  cursorFlyEnd: 1.27,
  cursorSettleEnd: 1.33,
  cardRiseStarts: [0.7, 0.63, 0.8, 0.53] as readonly number[],
  cardRiseDuration: 0.7,
  iconPopBase: 1.27,
  iconPopOffset: 0.03,
  iconPopStagger: 0.07,
  iconPopScaleDuration: 0.32,
  iconPopFadeDuration: 0.12,
  morphStart: 1.9,
  morphStep: 0.45,
} as const;

export const CURSOR_WAYPOINTS: readonly [number, number, number][] = [
  [0.33, 0, 0],
  [0.55, 0.25, 1.2],
  [0.8, 0.62, 2.2],
  [1.05, 0.9, 1.2],
  [1.27, 1, 0],
];

export const SCROLL_SMOOTHING = 0.06;
export const PANEL_SMOOTHING = 0.09;
export const CARD_INERTIA_BASE = 0.055;
export const CARD_INERTIA_STEP = 0.008;
export const WHEEL_SLOTS_TURN = 3;

export const DESKTOP_SCATTER: readonly [number, number, number][] = [
  [0.9, 0.34, 16],
  [0.68, 0.8, -10],
  [0.12, 0.86, -14],
  [0.34, 1.03, 8],
];

export const MOBILE_SCATTER: readonly [number, number, number][] = [
  [0.18, 0.72, -12],
  [0.52, 0.79, 8],
  [0.84, 0.69, 13],
  [0.24, 0.87, -6],
];

