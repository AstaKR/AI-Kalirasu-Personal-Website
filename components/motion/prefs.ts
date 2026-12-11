export type MotionEnv = { reduced: boolean; finePointer: boolean; deviceMemory?: number; saveData?: boolean };
export type MotionPrefs = { reducedMotion: boolean; finePointer: boolean; lite: boolean; rich: boolean };

/**
 * Single rule for how much motion a device gets.
 * lite: touch, low memory (<= 4 GB) or Save-Data on. rich: mouse + no reduced motion + not lite.
 */
export function getMotionPrefs({ reduced, finePointer, deviceMemory, saveData }: MotionEnv): MotionPrefs {
  const lite = !finePointer || (deviceMemory !== undefined && deviceMemory <= 4) || saveData === true;
  return { reducedMotion: reduced, finePointer, lite, rich: finePointer && !reduced && !lite };
}

/** What the server (and the hydration render) assumes: the calmest setting. */
export const SERVER_PREFS: MotionPrefs = { reducedMotion: true, finePointer: false, lite: true, rich: false };
