"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

/** Adds scroll-reveal, scroll-spy and a soft hero spotlight. Content is fully
 *  visible without JS: the hidden start state only applies once `rd-js` is set. */
export function DuckShell({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = ref.current;
    if (!root) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    root.classList.add("rd-js");

    const items = Array.from(root.querySelectorAll<HTMLElement>(".rd-reveal"));
    let io: IntersectionObserver | undefined;
    if (reduce || !("IntersectionObserver" in window)) {
      items.forEach((el) => el.classList.add("in"));
    } else {
      io = new IntersectionObserver(
        (entries) => {
          for (const e of entries) {
            if (e.isIntersecting) {
              e.target.classList.add("in");
              io?.unobserve(e.target);
            }
          }
        },
        { rootMargin: "0px 0px -8% 0px", threshold: 0.08 }
      );
      items.forEach((el) => io!.observe(el));
    }

    // scroll-spy for the sub navigation
    const links = Array.from(root.querySelectorAll<HTMLAnchorElement>(".rd-subnav a[data-spy]"));
    const targets = links
      .map((a) => document.getElementById(a.dataset.spy!))
      .filter((n): n is HTMLElement => !!n);
    let spy: IntersectionObserver | undefined;
    if ("IntersectionObserver" in window && targets.length) {
      spy = new IntersectionObserver(
        (entries) => {
          for (const e of entries) {
            if (e.isIntersecting) {
              links.forEach((a) =>
                a.classList.toggle("active", a.dataset.spy === (e.target as HTMLElement).id)
              );
            }
          }
        },
        { rootMargin: "-45% 0px -50% 0px" }
      );
      targets.forEach((t) => spy!.observe(t));
    }

    // hero spotlight
    const hero = root.querySelector<HTMLElement>(".rd-hero");
    const move = (ev: PointerEvent) => {
      if (!hero) return;
      const r = hero.getBoundingClientRect();
      hero.style.setProperty("--mx", `${((ev.clientX - r.left) / r.width) * 100}%`);
      hero.style.setProperty("--my", `${((ev.clientY - r.top) / r.height) * 100}%`);
    };
    if (hero && !reduce) hero.addEventListener("pointermove", move);

    return () => {
      io?.disconnect();
      spy?.disconnect();
      hero?.removeEventListener("pointermove", move);
      root.classList.remove("rd-js");
    };
  }, []);

  return (
    <div className="rd" ref={ref}>
      {children}
    </div>
  );
}

export type CodeTab = { id: string; label: string; file?: string; note?: string; node: ReactNode };

export function CodeTabs({ tabs, label }: { tabs: CodeTab[]; label: string }) {
  const [active, setActive] = useState(tabs[0].id);
  const current = tabs.find((t) => t.id === active) ?? tabs[0];
  return (
    <div className="rd-window">
      <div className="rd-window-bar">
        <span className="rd-dots" aria-hidden="true">
          <i />
          <i />
          <i />
        </span>
        <div className="rd-tabs" role="tablist" aria-label={label}>
          {tabs.map((t) => (
            <button
              key={t.id}
              role="tab"
              type="button"
              aria-selected={t.id === active}
              className={t.id === active ? "on" : ""}
              onClick={() => setActive(t.id)}
            >
              {t.label}
            </button>
          ))}
        </div>
        <span className="rd-window-file">{current.file ?? "duckdb"}</span>
      </div>
      <div className="rd-window-body" role="tabpanel" key={current.id}>
        {current.node}
      </div>
      {current.note ? <p className="rd-window-note">{current.note}</p> : null}
    </div>
  );
}

export function CopyButton({ text, label = "Copy" }: { text: string; label?: string }) {
  const [done, setDone] = useState(false);
  return (
    <button
      type="button"
      className="rd-copy"
      aria-label={`${label}: ${text.slice(0, 40)}`}
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(text);
          setDone(true);
          setTimeout(() => setDone(false), 1600);
        } catch {
          /* clipboard unavailable */
        }
      }}
    >
      {done ? "Copied" : label}
    </button>
  );
}

export function RefTabs({ cats }: { cats: [string, string[]][] }) {
  const [active, setActive] = useState(0);
  const [name, fns] = cats[active];
  return (
    <div className="rd-ref">
      <div className="rd-ref-tabs" role="tablist" aria-label="Function categories">
        {cats.map(([n, f], i) => (
          <button
            key={n}
            type="button"
            role="tab"
            aria-selected={i === active}
            className={i === active ? "on" : ""}
            onClick={() => setActive(i)}
          >
            {n}
            <span>{f.length}</span>
          </button>
        ))}
      </div>
      <div className="rd-ref-panel" role="tabpanel" key={name}>
        <h3>{name}</h3>
        <ul>
          {fns.map((f) => (
            <li key={f}>
              <code>{`rvbbit.${f}`}</code>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
