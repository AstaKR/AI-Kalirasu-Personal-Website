// Face positions on public/twin/portrait.webp (480×480), as fractions of width and height,
// measured from the top-left. Re-measure if the portrait is replaced.
export type P = { x: number; y: number };
export const landmarks = {
  eyeL: { x: 0.292, y: 0.55 },
  eyeR: { x: 0.567, y: 0.528 },
  eyeHalfHeight: 0.022,
  mouth: { x: 0.448, y: 0.772 },
  mouthHalfWidth: 0.115,
  chin: { x: 0.448, y: 0.94 },
};
