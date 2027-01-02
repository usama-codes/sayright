"use client";

import { track } from "@vercel/analytics";
import Link from "next/link";
import { useRef, useState } from "react";
import PracticeWidget from "./PracticeWidget";
import { type CheckerWord, MAX_TEXT, cleanText, entriesFor } from "@/lib/checker";
import type { Accent } from "@/lib/words";

/** `pick` is the chosen dictionary entry; -1 means "say it as an ordinary word". */
type Target = { text: string; entries: CheckerWord[]; pick: number };

let wordsRequest: Promise<CheckerWord[]> | null = null;

function loadWords(): Promise<CheckerWord[]> {
  wordsRequest ??= fetch("/pronunciation-checker/words.json")
    .then((r) => {
      if (!r.ok) throw new Error(`words.json: ${r.status}`);
      return r.json() as Promise<CheckerWord[]>;
    })
    .catch((e) => {
      wordsRequest = null; // let the next attempt retry
      throw e;
    });
  return wordsRequest;
}

/** Type anything, then hear it, record it and see which sounds to fix. */
export default function PronunciationChecker({ initial, examples }: { initial: string; examples: string[] }) {
  const [query, setQuery] = useState("");
  const [target, setTarget] = useState<Target>({ text: initial, entries: [], pick: -1 });
  const [accent, setAccent] = useState<Accent | null>(null);
  const [error, setError] = useState<string | null>(null);
  const latest = useRef(0);

  async function check(raw: string, source: "typed" | "example") {
    const text = cleanText(raw);
    if (!text) {
      setError("Type an English word, name or short phrase first.");
      return;
    }
    const request = ++latest.current;
    setError(null);
    try {
      const entries = entriesFor(text, await loadWords());
      if (request !== latest.current) return; // a newer word was chosen meanwhile
      setTarget({ text, entries, pick: entries.length ? 0 : -1 });
      track("checker", { query: text, source, found: entries.length > 0 });
    } catch {
      if (request === latest.current) setError("Couldn't load the word list. Check your connection and try again.");
    }
  }

  const entry = target.entries[target.pick];
  // An ordinary word goes in lower case, so "Reading" isn't read as the town.
  const text = entry ? entry.word : target.entries.length ? target.text.toLowerCase() : target.text;

  // Names can share a spelling with each other or with an everyday word (Reading, Nice).
  const ambiguous = target.entries.length > 1 || target.entries.some((w) => /^\p{Lu}/u.test(w.word));

  return (
    <div className="checker search">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          void check(query, "typed");
        }}
      >
        <label htmlFor="checker-text" className="sr-only">
          Word, name or short phrase to check
        </label>
        <input
          id="checker-text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onFocus={() => void loadWords().catch(() => {})}
          placeholder="Type any English word or phrase"
          autoComplete="off"
          autoCapitalize="none"
          maxLength={MAX_TEXT}
        />
        <button className="btn" type="submit">
          Check it
        </button>
      </form>
      {error && (
        <p className="error" role="alert">
          {error}
        </p>
      )}
      <div className="checker-examples" role="group" aria-label="Words to try">
        <span className="fine">Try:</span>
        {examples.map((w) => (
          <button key={w} type="button" className="btn quiet" onClick={() => void check(w, "example")}>
            {w}
          </button>
        ))}
      </div>

      <p className="checker-word" aria-live="polite">
        <span className="eyebrow">Now checking</span> <b>{entry ? entry.label : text}</b>
      </p>
      {ambiguous && (
        <div className="checker-examples" role="group" aria-label="Which one do you mean?">
          <span className="fine">Which one?</span>
          {target.entries.map((w, i) => (
            <button
              key={w.slug}
              type="button"
              className="btn quiet"
              aria-pressed={target.pick === i}
              onClick={() => setTarget({ ...target, pick: i })}
            >
              {w.label}
            </button>
          ))}
          <button
            type="button"
            className="btn quiet"
            aria-pressed={target.pick === -1}
            onClick={() => setTarget({ ...target, pick: -1 })}
          >
            As an everyday word
          </button>
        </div>
      )}

      <PracticeWidget
        key={`${text}|${entry?.slug ?? ""}`}
        text={text}
        speakAs={entry?.sayAs || undefined}
        ipa={entry && { us: entry.us, uk: entry.uk }}
        recording={entry?.audio}
        defaultAccent={accent ?? entry?.accent ?? "us"}
        onAccentChange={setAccent}
      />
      {entry && (
        <p className="fine">
          <Link href={`/pronounce/${entry.slug}`}>How to pronounce {entry.label}, syllable by syllable</Link>
        </p>
      )}
    </div>
  );
}
