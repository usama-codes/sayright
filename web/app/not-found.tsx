import Link from "next/link";

export default function NotFound() {
  return (
    <header className="headword">
      <h1>
        <b>That page isn&apos;t in the dictionary.</b>
      </h1>
      <p className="gloss">
        Search for the word from the <Link href="/">home page</Link>. If it isn&apos;t listed, you
        can still record yourself saying it and get feedback.
      </p>
    </header>
  );
}
