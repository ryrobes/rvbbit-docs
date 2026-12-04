import type { ReactNode } from "react";

/** Renders `code` spans inside plain README-style text. */
export function Inline({ text }: { text: string }) {
  const parts: ReactNode[] = [];
  text.split(/(`[^`]+`)/g).forEach((p, i) => {
    if (p.startsWith("`") && p.endsWith("`") && p.length > 2) {
      parts.push(<code key={i}>{p.slice(1, -1)}</code>);
    } else if (p) {
      parts.push(p);
    }
  });
  return <>{parts}</>;
}
