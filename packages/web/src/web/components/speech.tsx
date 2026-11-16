import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { Pause, Play, RotateCcw, Square, Volume2 } from "lucide-react";
type Audio = {
  speak: (text: string) => void;
  stop: () => void;
  reset: () => void;
  pause: () => void;
  resume: () => void;
  repeat: () => void;
  status: string;
  speed: number;
  setSpeed: (n: number) => void;
  supported: boolean;
  auto: boolean;
  setAuto: (v: boolean) => void;
};
export function speechChunks(text: string) {
  const chunks: string[] = [];
  let remaining = text;
  while (remaining.length) {
    let size = Math.min(250, remaining.length);
    if (size < remaining.length) {
      const space = remaining.slice(0, size).lastIndexOf(" ");
      if (space > 100) size = space + 1;
    }
    chunks.push(remaining.slice(0, size));
    remaining = remaining.slice(size);
  }
  return chunks;
}
const AudioContext = createContext<Audio | null>(null);
export function useReadAloud() {
  const value = useContext(AudioContext);
  if (!value) throw new Error("Audio provider missing");
  return value;
}
export function SpeechProvider({ children }: { children: ReactNode }) {
  const [status, setStatus] = useState("Ready");
  const [speed, setSpeed] = useState(0.85);
  const [auto, setAuto] = useState(false);
  const last = useRef("");
  const generation = useRef(0);
  const supported = typeof window !== "undefined" && "speechSynthesis" in window;
  const stop = useCallback(() => {
    generation.current++;
    if (supported) window.speechSynthesis.cancel();
    setStatus("Ready");
  }, [supported]);
  const reset = useCallback(() => {
    stop();
    last.current = "";
  }, [stop]);
  const speak = useCallback(
    (text: string) => {
      if (!supported) {
        setStatus("Read-aloud is unavailable in this browser.");
        return;
      }
      stop();
      last.current = text.trim().slice(0, 24000);
      if (!last.current) return;
      const chunks = speechChunks(last.current);
      const token = generation.current;
      function play(i: number) {
        if (token !== generation.current) return;
        if (i >= chunks.length) {
          setStatus("Finished");
          return;
        }
        const utterance = new SpeechSynthesisUtterance(chunks[i]!);
        utterance.lang = "en-GB";
        utterance.rate = speed;
        const voices = window.speechSynthesis.getVoices();
        const voice =
          voices.find((v) => v.lang === "en-GB") ?? voices.find((v) => v.lang.startsWith("en"));
        if (voice) utterance.voice = voice;
        utterance.onend = () => play(i + 1);
        utterance.onerror = () => {
          if (token === generation.current)
            setStatus("Audio could not play. Try again or read with a grown-up.");
        };
        setStatus("Speaking");
        window.speechSynthesis.speak(utterance);
      }
      play(0);
    },
    [supported, stop, speed],
  );
  function pause() {
    if (supported) {
      window.speechSynthesis.pause();
      setStatus("Paused");
    }
  }
  function resume() {
    if (supported) {
      window.speechSynthesis.resume();
      setStatus("Speaking");
    }
  }
  useEffect(
    () => () => {
      generation.current++;
      if (supported) window.speechSynthesis.cancel();
    },
    [supported],
  );
  return (
    <AudioContext.Provider
      value={{
        speak,
        stop,
        reset,
        pause,
        resume,
        repeat: () => speak(last.current),
        status,
        speed,
        setSpeed,
        supported,
        auto,
        setAuto,
      }}
    >
      {children}
    </AudioContext.Provider>
  );
}
export function SpeechControls({ scope }: { scope: string }) {
  const audio = useReadAloud();
  const { reset, speak, auto } = audio;
  useEffect(() => {
    reset();
  }, [scope, reset]); // Clear old instructions, including repeat, when the learner moves sections.
  useEffect(() => {
    if (!auto) return;
    const listener = (e: MouseEvent) => {
      const el = (e.target as Element)?.closest("main button, nav button");
      if (el && !el.closest(".audio-bar,.fern-panel") && !el.querySelector(".lucide-volume2")) {
        const label = el.getAttribute("aria-label") || el.textContent || "";
        window.requestAnimationFrame(() => speak(label));
      }
    };
    document.addEventListener("click", listener, true);
    return () => document.removeEventListener("click", listener, true);
  }, [auto, speak]);
  function read() {
    const selection = window.getSelection()?.toString();
    const panel =
      document.querySelector("main .knowledge-detail,main .learning-panel") ??
      document.querySelector("main");
    audio.speak(selection || (panel as HTMLElement)?.innerText || "Choose an adventure.");
  }
  return (
    <div className="audio-bar" aria-label="Read-aloud controls">
      <button className="text-button" onClick={read} disabled={!audio.supported}>
        <Volume2 size={18} />
        Read this page
      </button>
      <button
        aria-label={audio.status === "Paused" ? "Resume read-aloud" : "Pause read-aloud"}
        disabled={!["Speaking", "Paused"].includes(audio.status)}
        onClick={audio.status === "Paused" ? audio.resume : audio.pause}
      >
        {audio.status === "Paused" ? <Play size={18} /> : <Pause size={18} />}
      </button>
      <button aria-label="Repeat read-aloud" onClick={audio.repeat} disabled={!audio.supported}>
        <RotateCcw size={18} />
      </button>
      <button aria-label="Stop read-aloud" onClick={audio.stop}>
        <Square size={17} />
      </button>
      <label>
        Speed
        <select
          aria-label="Read-aloud speed"
          value={audio.speed}
          onChange={(e) => audio.setSpeed(Number(e.target.value))}
        >
          <option value={0.65}>Slow</option>
          <option value={0.85}>Gentle</option>
          <option value={1}>Normal</option>
        </select>
      </label>
      <label className="audio-auto">
        <input
          aria-label="Read selected buttons"
          type="checkbox"
          checked={audio.auto}
          onChange={(e) => audio.setAuto(e.target.checked)}
        />
        Read selected buttons
      </label>
      <output>{audio.supported ? audio.status : "No browser voice available"}</output>
    </div>
  );
}
export function ReadButton({ text, label = "Read aloud" }: { text: string; label?: string }) {
  const audio = useReadAloud();
  return (
    <button className="secondary" disabled={!audio.supported} onClick={() => audio.speak(text)}>
      <Volume2 size={18} />
      {label}
    </button>
  );
}
