"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import ThemeSwitch from "./ThemeSwitch";

type Topic = { slug: string; name: string };

/**
 * Desktop: topics inline in the masthead plus the theme switch.
 * Mobile: a Menu button opens a sidebar with the same topics and theme switch.
 */
export default function SiteNav({ topics }: { topics: Topic[] }) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const closeBtn = useRef<HTMLButtonElement>(null);
  const menuBtn = useRef<HTMLButtonElement>(null);

  const close = () => {
    setOpen(false);
    menuBtn.current?.focus();
  };

  useEffect(() => {
    if (!open) return;
    closeBtn.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && close();
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open]);

  const links = topics.map((t) => {
    const href = `/words/${t.slug}`;
    return (
      <Link key={t.slug} href={href} aria-current={pathname === href ? "page" : undefined} onClick={() => setOpen(false)}>
        {t.name}
      </Link>
    );
  });

  return (
    <>
      <nav className="nav-inline" aria-label="Browse by topic">
        {links}
        <Link href="/blog" aria-current={pathname.startsWith("/blog") ? "page" : undefined}>
          Guides
        </Link>
        <Link href="/suggest" className="nav-suggest" aria-current={pathname === "/suggest" ? "page" : undefined}>
          Suggest a word
        </Link>
      </nav>
      <div className="nav-inline-theme">
        <ThemeSwitch />
      </div>

      <button
        ref={menuBtn}
        type="button"
        className="menu-btn"
        aria-expanded={open}
        aria-controls="site-drawer"
        onClick={() => setOpen(true)}
      >
        <span className="burger" aria-hidden="true" />
        Menu
      </button>

      <div className={`drawer-scrim ${open ? "open" : ""}`} onClick={close} aria-hidden="true" />
      <aside
        id="site-drawer"
        className={`drawer ${open ? "open" : ""}`}
        aria-label="Site menu"
        aria-hidden={!open}
        inert={!open}
      >
        <div className="drawer-head">
          <span className="eyebrow">Browse by topic</span>
          <button ref={closeBtn} type="button" className="drawer-close" onClick={close} aria-label="Close menu">
            ✕
          </button>
        </div>
        <nav className="drawer-links" aria-label="Browse by topic">
          <Link href="/" aria-current={pathname === "/" ? "page" : undefined} onClick={() => setOpen(false)}>
            Home
          </Link>
          {links}
          <Link href="/pronunciation-checker" aria-current={pathname === "/pronunciation-checker" ? "page" : undefined} onClick={() => setOpen(false)}>
            Pronunciation checker
          </Link>
          <Link href="/quiz/british-place-names" aria-current={pathname === "/quiz/british-place-names" ? "page" : undefined} onClick={() => setOpen(false)}>
            Place names quiz
          </Link>
          <Link href="/blog" aria-current={pathname.startsWith("/blog") ? "page" : undefined} onClick={() => setOpen(false)}>
            Guides
          </Link>
          <Link href="/suggest" aria-current={pathname === "/suggest" ? "page" : undefined} onClick={() => setOpen(false)}>
            Suggest a word
          </Link>
        </nav>
        <div className="drawer-theme">
          <span className="eyebrow">Theme</span>
          <ThemeSwitch />
        </div>
      </aside>
    </>
  );
}
