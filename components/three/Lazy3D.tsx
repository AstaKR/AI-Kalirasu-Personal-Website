"use client";

import dynamic from "next/dynamic";
import { useSyncExternalStore, type ReactNode } from "react";

const Robot3D = dynamic(() => import("./Robot3D"), { ssr: false });
const NetworkGlobe = dynamic(() => import("./NetworkGlobe"), { ssr: false });

let webgl: boolean | undefined;
function detectWebGL() {
  if (webgl === undefined) {
    try {
      const c = document.createElement("canvas");
      webgl = !!(c.getContext("webgl2") || c.getContext("webgl"));
    } catch {
      webgl = false;
    }
  }
  return webgl;
}
const noop = () => () => {};
function useWebGL() {
  return useSyncExternalStore(noop, detectWebGL, () => false);
}

/** Renders a 3D scene only when WebGL is available; otherwise shows the fallback. */
export function Scene({ kind, fallback }: { kind: "robot" | "globe"; fallback: ReactNode }) {
  const ok = useWebGL();
  if (!ok) return <>{fallback}</>;
  return kind === "robot" ? <Robot3D /> : <NetworkGlobe />;
}
