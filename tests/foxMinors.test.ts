import { describe, expect, it, vi } from "vitest";
import { createListener, listenError } from "../components/twin/listen";
import { initialTwin } from "../components/twin/twinState";
import { rememberTwin, restoredTwin } from "../components/twin/useTwin";

describe("mic start failure", () => {
  it("reports an error and ends instead of staying in 'listening'", () => {
    class Broken {
      lang = ""; interimResults = false; continuous = false; maxAlternatives = 1;
      onresult = null; onerror = null; onend = null;
      start() { throw new Error("InvalidStateError"); }
      stop() {} abort() {}
    }
    const l = createListener("en-IN", { SpeechRecognition: Broken } as never)!;
    const onError = vi.fn();
    const onEnd = vi.fn();
    expect(() => l.start(() => {}, () => {}, onError, onEnd)).not.toThrow();
    expect(onError).toHaveBeenCalledWith(listenError("start"));
    expect(onEnd).toHaveBeenCalled();
  });
});

describe("greeting once per page load", () => {
  it("a reopened panel remembers the greeting and the voice setting, but not the phase", () => {
    rememberTwin({ ...initialTwin, greeted: true, voiceOn: true, phase: "speaking", dancing: true });
    expect(restoredTwin()).toEqual({ ...initialTwin, greeted: true, voiceOn: true });
    rememberTwin(initialTwin);
    expect(restoredTwin()).toEqual(initialTwin);
  });
});

describe("chat closed during the greeting", () => {
  it("does not remember voice-on for a greeting the visitor never heard", () => {
    rememberTwin({ ...initialTwin, voiceOn: true, greeted: false, phase: "greeting" });
    expect(restoredTwin()).toEqual(initialTwin);
    rememberTwin(initialTwin);
  });
});
