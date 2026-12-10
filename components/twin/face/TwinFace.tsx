"use client";

// Kalirasu's photo, brought to life with a small WebGL shader: breathing, blinking, a slight
// turn toward the pointer and a mouth that follows speech. Falls back to the plain photo.
import { useEffect, useRef, useState } from "react";
import type { TwinPhase } from "../twinState";
import { faceConfig } from "./config";
import { FRAGMENT, VERTEX } from "./shader";
import { blinkAmount, faceUniforms, nextBlink } from "./uniforms";

export const PORTRAIT = "/twin/portrait.webp";

type Props = { mouth: () => number; phase: TwinPhase; size: number };

function webglOk(): boolean {
  if (typeof document === "undefined") return true;
  try {
    return !!document.createElement("canvas").getContext("webgl");
  } catch {
    return false;
  }
}

function compile(gl: WebGLRenderingContext): WebGLProgram | null {
  const prog = gl.createProgram();
  if (!prog) return null;
  for (const [type, src] of [
    [gl.VERTEX_SHADER, VERTEX],
    [gl.FRAGMENT_SHADER, FRAGMENT],
  ] as const) {
    const sh = gl.createShader(type);
    if (!sh) return null;
    gl.shaderSource(sh, src);
    gl.compileShader(sh);
    if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
      console.warn("twin face shader:", gl.getShaderInfoLog(sh));
      return null;
    }
    gl.attachShader(prog, sh);
  }
  gl.linkProgram(prog);
  return gl.getProgramParameter(prog, gl.LINK_STATUS) ? prog : null;
}

const RING: Record<TwinPhase, string> = {
  idle: "shadow-[0_0_0_2px_rgba(25,182,255,0.35),0_0_24px_-4px_rgba(25,182,255,0.5)]",
  greeting: "twin-ring-speak shadow-[0_0_0_3px_rgba(25,182,255,0.9),0_0_34px_0_rgba(25,182,255,0.7)]",
  speaking: "twin-ring-speak shadow-[0_0_0_3px_rgba(25,182,255,0.9),0_0_34px_0_rgba(25,182,255,0.7)]",
  listening: "twin-ring-listen shadow-[0_0_0_3px_rgba(52,211,153,0.9),0_0_34px_0_rgba(52,211,153,0.6)]",
};

export default function TwinFace({ mouth, phase, size }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const mouthRef = useRef(mouth);
  const [fallback, setFallback] = useState(() => !webglOk());

  useEffect(() => {
    mouthRef.current = mouth;
  });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || fallback) return;
    const gl = canvas.getContext("webgl", { antialias: false, premultipliedAlpha: false });
    const prog = gl && compile(gl);
    if (!gl || !prog) {
      setFallback(true);
      return;
    }
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = canvas.height = Math.round(size * dpr);
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.useProgram(prog);

    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    const aPos = gl.getAttribLocation(prog, "aPos");
    gl.enableVertexAttribArray(aPos);
    gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);
    const loc = (n: string) => gl.getUniformLocation(prog, n);
    const u = { breath: loc("uBreath"), mouth: loc("uMouth"), blink: loc("uBlink"), tilt: loc("uTilt") };

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0;
    let blinkAt = nextBlink(performance.now(), Math.random);
    let blinkStart = -1e9;
    const tilt = { x: 0, y: 0, tx: 0, ty: 0 };
    const onPointer = (e: PointerEvent) => {
      const r = canvas.getBoundingClientRect();
      tilt.tx = ((e.clientX - (r.left + r.width / 2)) / window.innerWidth) * 0.07;
      tilt.ty = ((e.clientY - (r.top + r.height / 2)) / window.innerHeight) * 0.07;
    };

    const draw = (now: number) => {
      if (now >= blinkAt) {
        blinkStart = now;
        blinkAt = nextBlink(now, Math.random);
      }
      tilt.x += (tilt.tx - tilt.x) * 0.06;
      tilt.y += (tilt.ty - tilt.y) * 0.06;
      const v = faceUniforms(
        { time: now / 1000, mouth: mouthRef.current(), blink: blinkAmount(now - blinkStart), tiltX: tilt.x, tiltY: tilt.y, reduced },
        faceConfig,
      );
      gl.uniform1f(u.breath, v.uBreath);
      gl.uniform1f(u.mouth, v.uMouth);
      gl.uniform1f(u.blink, v.uBlink);
      gl.uniform2f(u.tilt, v.uTilt[0], v.uTilt[1]);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    };
    const loop = (now: number) => {
      draw(now);
      raf = requestAnimationFrame(loop);
    };

    const img = new Image();
    img.onload = () => {
      const tex = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, img);
      if (reduced) draw(performance.now());
      else {
        window.addEventListener("pointermove", onPointer, { passive: true });
        raf = requestAnimationFrame(loop);
      }
    };
    img.onerror = () => setFallback(true);
    img.src = PORTRAIT;

    // requestAnimationFrame already pauses in hidden tabs; unmounting stops it for good.
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", onPointer);
      img.onload = null;
      gl.getExtension("WEBGL_lose_context")?.loseContext();
    };
  }, [size, fallback]);

  return (
    <div
      className={`relative shrink-0 overflow-hidden rounded-full bg-navy transition-shadow duration-300 ${RING[phase]}`}
      style={{ width: size, height: size }}
      data-phase={phase}
    >
      {fallback ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={PORTRAIT} alt="Kalirasu K" width={size} height={size} className="h-full w-full object-cover" />
      ) : (
        <canvas ref={canvasRef} role="img" aria-label="Kalirasu K, animated AI twin" className="h-full w-full" style={{ width: size, height: size }} />
      )}
    </div>
  );
}
