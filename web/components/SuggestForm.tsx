"use client";

import { track } from "@vercel/analytics";
import Link from "next/link";
import { useState } from "react";
import { API_URL } from "@/lib/site";

type Entry = { slug: string; word: string };

const CATEGORIES = [
  ["", "Not sure"],
  ["names", "A person's name"],
  ["places", "A place"],
  ["brands", "A brand or product"],
  ["food", "Food or drink"],
  ["medical", "A medical word"],
  ["tricky", "An ordinary word that trips people up"],
  ["other", "Something else"],
] as const;

export default function SuggestForm({ index, initialWord = "" }: { index: Entry[]; initialWord?: string }) {
  const [word, setWord] = useState(initialWord);
  const [category, setCategory] = useState("");
  const [note, setNote] = useState("");
  const [website, setWebsite] = useState("");
  const [state, setState] = useState<"idle" | "sending">("idle");
  const [done, setDone] = useState<{ word: string; count: number } | null>(null);
  const [error, setError] = useState<string | null>(null);

  const q = word.trim().toLowerCase();
  const existing = q ? index.find((e) => e.word.toLowerCase() === q) : undefined;

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!q || existing) return;
    setState("sending");
    setError(null);
    try {
      const res = await fetch(`${API_URL}/api/suggest`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ word: word.trim(), category: category || null, note: note.trim() || null, website }),
      });
      const body = await res.json().catch(() => null);
      if (!res.ok) {
        const detail = typeof body?.detail === "string" ? body.detail : null;
        throw new Error(detail ?? `Couldn't send that (error ${res.status}). Try again.`);
      }
      track("suggest", { word: word.trim().slice(0, 60), category: category || "unknown" });
      setDone({ word: body.word ?? word.trim(), count: body.count ?? 1 });
      setWord("");
      setNote("");
      setCategory("");
    } catch (err) {
      setError(
        err instanceof TypeError
          ? "Couldn't reach the server. Check your connection and try again."
          : err instanceof Error
            ? err.message
            : "Couldn't send that. Try again.",
      );
    } finally {
      setState("idle");
    }
  }

  return (
    <form className="suggest-form" onSubmit={submit}>
      <div className="field">
        <label htmlFor="sg-word">Word or name</label>
        <input
          id="sg-word"
          value={word}
          onChange={(e) => {
            setWord(e.target.value);
            setDone(null);
          }}
          placeholder="Like Nguyen, Gyllenhaal or quinoa"
          autoComplete="off"
          maxLength={60}
          required
        />
        {existing && (
          <p className="fine">
            We already have it: <Link href={`/pronounce/${existing.slug}`}>how to pronounce {existing.word}</Link>.
          </p>
        )}
      </div>

      <div className="field">
        <label htmlFor="sg-cat">What is it?</label>
        <select id="sg-cat" value={category} onChange={(e) => setCategory(e.target.value)}>
          {CATEGORIES.map(([v, label]) => (
            <option key={v} value={v}>
              {label}
            </option>
          ))}
        </select>
      </div>

      <div className="field">
        <label htmlFor="sg-note">
          Anything that helps? <span className="optional">(optional)</span>
        </label>
        <textarea
          id="sg-note"
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder="Who or what it is, or where you heard it said"
          maxLength={200}
          rows={3}
        />
      </div>

      {/* hidden from people; bots that fill every field get ignored */}
      <div className="hp" aria-hidden="true">
        <label htmlFor="sg-website">Website</label>
        <input id="sg-website" tabIndex={-1} autoComplete="off" value={website} onChange={(e) => setWebsite(e.target.value)} />
      </div>

      <button className="btn" type="submit" disabled={state === "sending" || !q || Boolean(existing)}>
        {state === "sending" ? "Sending…" : "Suggest it"}
      </button>

      {error && (
        <p className="error" role="alert">
          {error}
        </p>
      )}
      {done && (
        <p className="sent" role="status">
          Thanks! “{done.word}” is on the list
          {done.count > 1 ? `, and ${done.count} people have asked for it so far` : ""}. Want to add another?
        </p>
      )}
    </form>
  );
}
