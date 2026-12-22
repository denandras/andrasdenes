"use client";

import { useEffect, useRef, type HTMLAttributes } from "react";
import { setRagParagraph } from "@/lib/good-rag";

type SetRagTextProps = Omit<HTMLAttributes<HTMLParagraphElement>, "children"> & {
  text: string;
  slack?: number;
};

/* A paragraph set on a good rag. Renders the plain text on the server, then
   takes over on the client: the words are re-broken (dynamic programming)
   and the short lines get their slack back in word/letter spacing. Re-sets
   on resize and once the webfont has loaded. */
export default function SetRagText({ text, className, style, slack = 0.8, ...rest }: SetRagTextProps) {
  const ref = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    const p = ref.current;
    if (!p) return;

    let raf = 0;
    const schedule = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => setRagParagraph(p, text, { slack }));
    };

    schedule();

    let ro: ResizeObserver | undefined;
    if ("ResizeObserver" in window) {
      let lastW = p.clientWidth;
      ro = new ResizeObserver(() => {
        const w = p.clientWidth;
        if (Math.abs(w - lastW) > 0.5) {
          lastW = w;
          schedule();
        }
      });
      ro.observe(p);
    }

    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(schedule);
    }

    return () => {
      cancelAnimationFrame(raf);
      ro?.disconnect();
    };
  }, [text, slack]);

  return (
    <p ref={ref} className={className} style={style} {...rest}>
      {text}
    </p>
  );
}
