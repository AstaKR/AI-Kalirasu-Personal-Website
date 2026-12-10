// WebGL 1 shaders for the twin's face. Coordinates are image coordinates (y down).
import { landmarks } from "./landmarks";

const f = (n: number) => n.toFixed(4);
const v2 = (p: { x: number; y: number }) => `vec2(${f(p.x)}, ${f(p.y)})`;

export const VERTEX = `
attribute vec2 aPos;
varying vec2 vUv;
void main() {
  vUv = vec2(aPos.x * 0.5 + 0.5, 0.5 - aPos.y * 0.5);
  gl_Position = vec4(aPos, 0.0, 1.0);
}`;

export const FRAGMENT = `
precision mediump float;
varying vec2 vUv;
uniform sampler2D uTex;
uniform float uBreath;
uniform float uMouth;
uniform float uBlink;
uniform vec2 uTilt;

const vec2 EYE_L = ${v2(landmarks.eyeL)};
const vec2 EYE_R = ${v2(landmarks.eyeR)};
const float EYE_H = ${f(landmarks.eyeHalfHeight)};
const vec2 MOUTH = ${v2(landmarks.mouth)};
const float MOUTH_W = ${f(landmarks.mouthHalfWidth)};
const vec2 CHIN = ${v2(landmarks.chin)};

float ellipse(vec2 p, vec2 c, vec2 r) {
  return 1.0 - smoothstep(0.55, 1.0, length((p - c) / r));
}

// Blink: an eyelid, coloured like the skin just above the eye, slides down over it.
vec3 lid(vec3 col, vec2 uv, vec2 eye) {
  float halfW = 0.058;
  float dx = (uv.x - eye.x) / halfW;
  if (abs(dx) > 1.0 || uBlink <= 0.0) return col;
  float curve = sqrt(1.0 - dx * dx);
  float top = eye.y - EYE_H * 1.25 * curve;
  float edge = top + (EYE_H * 2.5 * curve) * uBlink;
  if (uv.y < top || uv.y > edge + 0.004) return col;
  vec3 skin = texture2D(uTex, vec2(uv.x, eye.y - EYE_H * 1.45)).rgb * 0.95;
  float inside = 1.0 - smoothstep(edge - 0.002, edge + 0.002, uv.y);
  float side = 1.0 - smoothstep(0.75, 1.0, abs(dx));
  vec3 lidCol = mix(skin, vec3(0.12, 0.08, 0.07), smoothstep(edge - 0.009, edge - 0.001, uv.y) * 0.95);
  return mix(col, lidCol, max(inside, 0.0) * side);
}

void main() {
  vec2 c = vec2(0.5, 0.6);
  // Breathing: a tiny scale about the face.
  vec2 uv = c + (vUv - c) / (1.0 + uBreath);
  // Head sway: the middle of the face shifts a little more than the edges.
  float centre = 1.0 - smoothstep(0.0, 0.65, length(uv - c));
  uv -= uTilt * 0.4 * centre;

  // Mouth: shift the lower lip and jaw down, fading out toward the cheeks and chin.
  float jawH = (CHIN.y - MOUTH.y) * 1.15;
  vec2 jawR = vec2(MOUTH_W * 1.35, jawH);
  float jaw = (uv.y > MOUTH.y - 0.004) ? ellipse(uv, vec2(MOUTH.x, MOUTH.y + jawH * 0.15), jawR) : 0.0;
  float drop = uMouth * 0.022 * jaw;
  vec2 src = vec2(uv.x, uv.y - drop);
  vec3 col = texture2D(uTex, src).rgb;

  // The opening between the lips: a soft dark band where the jaw moved away.
  float across = 1.0 - smoothstep(0.55, 1.0, abs(uv.x - MOUTH.x) / MOUTH_W);
  float gap = smoothstep(MOUTH.y - 0.002, MOUTH.y + 0.004, uv.y) * (1.0 - smoothstep(MOUTH.y + drop * 0.55, MOUTH.y + drop + 0.002, uv.y));
  col = mix(col, vec3(0.16, 0.06, 0.06), gap * across * min(1.0, uMouth * 1.6) * 0.8);

  col = lid(col, uv, EYE_L);
  col = lid(col, uv, EYE_R);
  gl_FragColor = vec4(col, 1.0);
}`;
