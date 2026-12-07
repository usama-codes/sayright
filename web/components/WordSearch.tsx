"use client";

import { track } from "@vercel/analytics";
import { useRouter } from "next/navigation";
import { useState } from "react";
import PracticeWidget from "./PracticeWidget";

type Entry = { slug: string; word: string };

/** Search box: jumps to a curated word page, or lets you practise any word inline. */
export default function WordSearch({ index }: { index: Entry[] }) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [freeText, setFreeText] = useState<string | null>(null);

  const q = query.trim().toLowerCase();
  const matches = q ? index.filter((e) => e.word.toLowerCase().includes(q)).slice(0, 6) : [];

  function go(e: React.FormEvent) {
    e.preventDefault();
    if (!q) return;
    const exact = index.find((x) => x.word.toLowerCase() === q);
    // misses show which words people want that we don't have yet
    track("search", { query: q.slice(0, 60), found: Boolean(exact) });
    if (exact) router.push(`/pronounce/${exact.slug}`);
    else setFreeText(query.trim().slice(0, 60));
  }

  return (
    <div className="search">
      <form onSubmit={go} role="search">
        <label htmlFor="q" className="sr-only">
          Word or name to pronounce
        </label>
        <input
          id="q"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setFreeText(null);
          }}
          placeholder="A word or name, like Siobhan"
          autoComplete="off"
          maxLength={60}
        />
        <button className="btn" type="submit">
          Look up
        </button>
      </form>
      {matches.length > 0 && !freeText && (
        <ul className="suggest">
          {matches.map((m) => (
            <li key={m.slug}>
              <a href={`/pronounce/${m.slug}`}>{m.word}</a>
            </li>
          ))}
        </ul>
      )}
      {freeText && (
        <>
          <p className="fine">
            “{freeText}” isn&apos;t in the dictionary yet. You can still record it and we&apos;ll
            check it against a standard pronunciation, or{" "}
            <a href={`/suggest?word=${encodeURIComponent(freeText)}`}>suggest we add it</a>.
          </p>
          <PracticeWidget key={freeText} text={freeText} />
        </>
      )}
    </div>
  );
}
