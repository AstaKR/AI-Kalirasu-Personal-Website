// Switches for the twin's face. Kalirasu decides `mouth` from the screenshots.
export const faceConfig = { mouth: true };
export type FaceConfig = typeof faceConfig;

// The greeting in Kalirasu's own voice. Set to "/twin/greeting-en.m4a" once that file is in
// public/twin/; until then the browser voice reads the greeting text.
export const twinAudio: { greeting: string | null } = { greeting: null };
