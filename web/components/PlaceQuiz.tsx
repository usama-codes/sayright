"use client";

import { track } from "@vercel/analytics";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { Question } from "@/lib/quiz";

type Props = { pool: Question[]; size: number; url: string };
type Item = { q: Question; options: string[] };

function shuffled<T>(list: T[]): T[] {
  const out = [...list];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

// The server renders this round, so it can't be random: where the right answer goes each time.
const OPENING_SPOTS = [1, 0, 2, 1, 2, 0, 1, 2, 0, 1];

function openingRound(pool: Question[], size: number): Item[] {
  return pool.slice(0, size).map((q, i) => {
    const [answer, ...options] = q.options;
    options.splice(OPENING_SPOTS[i % OPENING_SPOTS.length], 0, answer);
    return { q, options };
  });
}

/** Later rounds use places not seen yet, then start the pool again. */
function nextRound(pool: Question[], size: number, seen: Set<string>): Item[] {
  const fresh = shuffled(pool.filter((q) => !seen.has(q.slug)));
  const rest = shuffled(pool.filter((q) => seen.has(q.slug)));
  return [...fresh, ...rest].slice(0, size).map((q) => ({ q, options: shuffled(q.options) }));
}

function verdict(score: number, total: number): string {
  if (score === total) return "Perfect. You could read the travel news on local radio.";
  if (score >= total * 0.7) return "Very good. Only the sneaky ones got you.";
  if (score >= total * 0.4) return "Not bad. British spelling is not on your side.";
  return "You're in good company: most visitors get these wrong.";
}

export default function PlaceQuiz({ pool, size, url }: Props) {
  const [round, setRound] = useState(() => openingRound(pool, size));
  const [at, setAt] = useState(0);
  const [picks, setPicks] = useState<string[]>([]);
  const [copied, setCopied] = useState(false);
  const [moved, setMoved] = useState(0);
  const seen = useRef(new Set<string>());
  const heading = useRef<HTMLHeadingElement>(null);

  // After "Next", the button that had focus is gone: move focus to the new heading.
  useEffect(() => {
    if (moved) heading.current?.focus();
  }, [moved]);

  const score = picks.filter((p, i) => p === round[i].q.options[0]).length;
  const finished = at === round.length;

  function pick(option: string) {
    if (picks.length > at) return;
    if (at === 0) track("quiz_start", { quiz: "british-place-names" });
    setPicks([...picks, option]);
  }

  function next() {
    if (at + 1 === round.length) track("quiz_done", { quiz: "british-place-names", score });
    setAt(at + 1);
    setMoved(moved + 1);
  }

  function again() {
    if (seen.current.size + size > pool.length) seen.current.clear();
    round.forEach((i) => seen.current.add(i.q.slug));
    setRound(nextRound(pool, size, seen.current));
    setAt(0);
    setPicks([]);
    setCopied(false);
    setMoved(moved + 1);
  }

  async function share() {
    const text = `I got ${score}/${round.length} on the British place names pronunciation quiz. Can you beat me?`;
    track("quiz_share", { quiz: "british-place-names", score });
    try {
      if (navigator.share) await navigator.share({ text, url });
      else {
        await navigator.clipboard.writeText(`${text} ${url}`);
        setCopied(true);
      }
    } catch {
      // closed the share sheet, or the clipboard is blocked: nothing to do
    }
  }

  if (finished) {
    return (
      <section className="practice quiz" aria-labelledby="quiz-title">
        <h2 id="quiz-title" ref={heading} tabIndex={-1}>
          You got {score} out of {round.length}
        </h2>
        <p>{verdict(score, round.length)}</p>
        <ol className="quiz-review">
          {round.map(({ q }, i) => {
            const right = picks[i] === q.options[0];
            return (
              <li key={q.slug}>
                <span className={right ? "quiz-mark good" : "quiz-mark poor"}>{right ? "Right" : "Wrong"}</span>{" "}
                <Link href={`/pronounce/${q.slug}`}>{q.word}</Link> is <b>{q.options[0]}</b>
              </li>
            );
          })}
        </ol>
        <div className="practice-actions">
          <button type="button" className="btn record" onClick={share}>
            Share your score
          </button>
          <button type="button" className="btn" onClick={again}>
            Play again with new places
          </button>
        </div>
        <p className="fine" aria-live="polite">
          {copied ? "Copied. Paste it anywhere." : "Open a place to hear it and record yourself saying it."}
        </p>
      </section>
    );
  }

  const { q, options } = round[at];
  const picked = picks[at];
  const answer = q.options[0];
  return (
    <section className="practice quiz" aria-labelledby="quiz-title">
      <p className="eyebrow">
        Question {at + 1} of {round.length}
      </p>
      <h2 id="quiz-title" ref={heading} tabIndex={-1}>
        How do you say <b>{q.word}</b>?
      </h2>
      <p className="fine">{q.where}</p>
      <div className="quiz-options" role="group" aria-labelledby="quiz-title">
        {options.map((o) => {
          const state = !picked ? "" : o === answer ? "good" : o === picked ? "poor" : "";
          return (
            <button
              key={o}
              type="button"
              className={`btn quiz-option ${state}`}
              aria-pressed={picked === o}
              aria-disabled={Boolean(picked)}
              onClick={() => pick(o)}
            >
              {o}
              {state && <span className="quiz-tag">{state === "good" ? "Right answer" : "Your answer"}</span>}
            </button>
          );
        })}
      </div>
      <div aria-live="polite">
        {picked && (
          <p>
            <b>{picked === answer ? "Yes." : `No, it's ${answer}.`}</b> {q.why}
          </p>
        )}
      </div>
      {picked && (
        <button type="button" className="btn record" onClick={next}>
          {at + 1 === round.length ? "See your score" : "Next place"}
        </button>
      )}
    </section>
  );
}
