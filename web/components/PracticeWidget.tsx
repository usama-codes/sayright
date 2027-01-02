"use client";

import { track } from "@vercel/analytics";
import { useCallback, useEffect, useRef, useState } from "react";
import { API_URL } from "@/lib/site";
import type { Accent, Audio } from "@/lib/words";

type Step = {
  expected: string | null;
  heard: string | null;
  status: "correct" | "close" | "wrong" | "missing" | "extra";
  score: number;
  tip: string | null;
};

type ScoreResult = { score: number; verdict: string; ipa: string; alignment: Step[] };

type Props = {
  text: string;
  /** What browser speech should read (curated respelling for names and brands). */
  speakAs?: string;
  /** Curated IPA per accent; without it the API works out the pronunciation. */
  ipa?: Partial<Record<Accent, string>>;
  /** A real recording (Wikimedia Commons), preferred over synthetic speech. */
  recording?: Audio | null;
  defaultAccent?: Accent;
  onAccentChange?: (accent: Accent) => void;
};

const MAX_MS = 5000;

const STATUS_LABEL: Record<Step["status"], string> = {
  correct: "right",
  close: "nearly",
  wrong: "different sound",
  missing: "left out",
  extra: "added",
};

export default function PracticeWidget({ text, speakAs, ipa, recording, defaultAccent = "us", onAccentChange }: Props) {
  const [accent, setAccent] = useState<Accent>(defaultAccent);
  const [state, setState] = useState<"idle" | "recording" | "scoring">("idle");
  const [result, setResult] = useState<ScoreResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const recorder = useRef<MediaRecorder | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const player = useRef<HTMLAudioElement | null>(null);

  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current);
      // Leaving mid-recording throws the attempt away instead of scoring it.
      if (recorder.current) recorder.current.onstop = null;
      recorder.current?.stream.getTracks().forEach((t) => t.stop());
    },
    [],
  );

  // The scoring server scales to zero when idle. Wake it while the visitor reads
  // and listens, so it's warm by the time they press Record (once per tab).
  useEffect(() => {
    try {
      if (sessionStorage.getItem("sr-warm")) return;
      sessionStorage.setItem("sr-warm", "1");
    } catch {
      /* storage blocked: warm anyway */
    }
    void fetch(`${API_URL}/api/health`).catch(() => {});
  }, []);

  const switchAccent = (a: Accent) => {
    setAccent(a);
    onAccentChange?.(a);
    setResult(null);
    setError(null);
  };

  const speak = useCallback(
    (rate: number) => {
      if (!("speechSynthesis" in window)) return;
      const u = new SpeechSynthesisUtterance(speakAs ?? text);
      u.lang = accent === "us" ? "en-US" : "en-GB";
      u.rate = rate;
      const voice = window.speechSynthesis.getVoices().find((v) => v.lang === u.lang);
      if (voice) u.voice = voice;
      window.speechSynthesis.cancel();
      window.speechSynthesis.speak(u);
    },
    [accent, speakAs, text],
  );

  const hear = useCallback(
    (slow: boolean) => {
      track("hear", { word: text, slow, source: recording ? "recording" : "speech" });
      if (recording && player.current) {
        player.current.playbackRate = slow ? 0.7 : 1;
        player.current.currentTime = 0;
        void player.current.play().catch(() => speak(slow ? 0.55 : 0.85));
        return;
      }
      speak(slow ? 0.55 : 0.85);
    },
    [recording, speak, text],
  );

  const submit = useCallback(
    async (blob: Blob) => {
      setState("scoring");
      const form = new FormData();
      form.append("audio", blob, "attempt.webm");
      form.append("text", text);
      form.append("accent", accent);
      const curated = ipa?.[accent];
      if (curated) form.append("ipa", curated);
      try {
        const res = await fetch(`${API_URL}/api/score`, { method: "POST", body: form });
        const body = await res.json().catch(() => null);
        if (!res.ok) throw new Error(body?.detail ?? "The scoring server isn't available right now. Please try again later.");
        const r = body as ScoreResult;
        setResult(r);
        track("scored", {
          word: text,
          accent,
          score: r.score,
          band: r.score >= 85 ? "good" : r.score >= 60 ? "fair" : "poor",
          heard: r.alignment.some((s) => s.heard),
        });
      } catch (e) {
        track("score_error", { word: text, kind: e instanceof TypeError ? "network" : "api" });
        setError(
          e instanceof TypeError
            ? "Couldn't reach the scoring server. Check your connection and try again."
            : e instanceof Error
              ? e.message
              : "Scoring failed. Try again.",
        );
      } finally {
        setState("idle");
      }
    },
    [accent, ipa, text],
  );

  const stop = useCallback(() => {
    if (timer.current) clearTimeout(timer.current);
    if (recorder.current?.state === "recording") recorder.current.stop();
  }, []);

  const start = useCallback(async () => {
    setError(null);
    setResult(null);
    let stream: MediaStream;
    try {
      stream = await navigator.mediaDevices.getUserMedia({
        audio: { echoCancellation: true, noiseSuppression: true, channelCount: 1 },
      });
    } catch {
      track("mic_blocked", { word: text });
      setError("Microphone access is blocked. Allow it in your browser's site settings, then record again.");
      return;
    }
    const rec = new MediaRecorder(stream);
    const chunks: Blob[] = [];
    rec.ondataavailable = (e) => e.data.size && chunks.push(e.data);
    rec.onstop = () => {
      stream.getTracks().forEach((t) => t.stop());
      void submit(new Blob(chunks, { type: rec.mimeType || "audio/webm" }));
    };
    recorder.current = rec;
    track("record", { word: text, accent });
    rec.start();
    setState("recording");
    timer.current = setTimeout(stop, MAX_MS);
  }, [accent, stop, submit, text]);

  return (
    <section className="practice" aria-labelledby="practice-title">
      {recording && <audio ref={player} preload="none" src={recording.mp3} />}
      <div className="practice-bar">
        <h2 id="practice-title" className="eyebrow">
          Try it yourself
        </h2>
        <div className="accent-switch" role="group" aria-label="Accent to score against">
          {(["us", "uk"] as const).map((a) => (
            <button key={a} type="button" aria-pressed={accent === a} onClick={() => switchAccent(a)}>
              {a === "us" ? "American" : "British"}
            </button>
          ))}
        </div>
      </div>

      <div className="practice-actions">
        <button type="button" className="btn" onClick={() => hear(false)}>
          Hear it
        </button>
        <button type="button" className="btn quiet" onClick={() => hear(true)}>
          Hear it slowly
        </button>
        {state === "recording" ? (
          <button type="button" className="btn record live" onClick={stop}>
            <span className="rec-dot" aria-hidden="true" /> Stop
          </button>
        ) : (
          <button type="button" className="btn record" onClick={start} disabled={state === "scoring"}>
            <span className="rec-dot" aria-hidden="true" /> {state === "scoring" ? "Checking…" : "Record"}
          </button>
        )}
      </div>
      <p className="fine">
        {state === "recording"
          ? "Recording. Say it once, then press Stop."
          : recording
            ? "“Hear it” plays a real recording from Wikimedia Commons. Your recordings are checked, then deleted."
            : "Your recordings are checked, then deleted."}
      </p>

      {error && (
        <p className="error" role="alert">
          {error}
        </p>
      )}
      {result && <Result result={result} />}
    </section>
  );
}

function Result({ result }: { result: ScoreResult }) {
  const tips = result.alignment.filter((s) => s.tip && s.status !== "correct");
  const band = result.score >= 85 ? "good" : result.score >= 60 ? "fair" : "poor";
  if (!result.alignment.some((s) => s.heard)) {
    return (
      <div className="result" aria-live="polite">
        <p className="verdict poor">
          <span className="text">{result.verdict}</span>
        </p>
      </div>
    );
  }
  return (
    <div className="result" aria-live="polite">
      <p className={`verdict ${band}`}>
        <span className="num">{result.score}</span>
        <span className="of">/100</span>
        <span className="text">{result.verdict}</span>
      </p>

      <ol className="tracks" aria-label="Your sounds compared with the target, one column per sound">
        <li className="col labels" aria-hidden="true">
          <span>Target</span>
          <span>You</span>
        </li>
        {result.alignment.map((s, i) => (
          <li
            key={i}
            className="col"
            aria-label={`${s.expected ? `target ${s.expected}` : "no target sound"}, you said ${s.heard ?? "nothing"}: ${STATUS_LABEL[s.status]}`}
          >
            <span className={`cell target ${s.expected ? "" : "empty"}`} aria-hidden="true">
              {s.expected ?? ""}
            </span>
            <span className={`cell you ${s.status}`} title={STATUS_LABEL[s.status]} aria-hidden="true">
              {s.heard ?? "–"}
            </span>
          </li>
        ))}
      </ol>
      <p className="key">
        <i className="k correct" /> right <i className="k close" /> nearly <i className="k wrong" /> different
        sound <i className="k missing" /> left out <i className="k extra" /> added
      </p>

      {tips.length > 0 && (
        <ul className="tips">
          {tips.slice(0, 3).map((s, i) => (
            <li key={i}>
              <span className="ipa">/{s.expected}/</span> {s.tip}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
