/* good-rag — set a paragraph ragged on a good rag, in the browser.
   Ported from the Design Experiments plate `andrasdenes-good-rag`
   (github.com/denandras/design). Two measured steps:

   1. Break: measure the words and run a small dynamic-programming search for
      the breaks that minimise the summed square of the gaps left at the end
      of each line (the last line of a paragraph is free).
   2. Fill: close each remaining gap a little — word spacing first, then a
      touch of tracking — never past the allowance, never past the measure.

   Works for left- and right-aligned paragraphs (the site alternates them on
   wide screens): the ragged edge is whichever side the text is not flush to.
   Words are never changed. */

export type RagOptions = {
  /** 0..1 — how much of the gap a short line may take back. Default 0.8. */
  slack?: number;
};

type Box = {
  width: number;
  /* getBoundingClientRect is in transformed px (the site's reveal animates
     the paragraph with scale(0.996)); offsetWidth/clientWidth are layout px.
     Measured rect widths are divided by `scale` so the breaks are decided in
     layout pixels. */
  scale: number;
};

type Line = {
  words: HTMLElement[];
  width: number;
};

function boxOf(p: HTMLElement): Box {
  const cs = getComputedStyle(p);
  const padL = parseFloat(cs.paddingLeft) || 0;
  const padR = parseFloat(cs.paddingRight) || 0;
  const rectW = p.getBoundingClientRect().width;
  const layoutW = p.offsetWidth;
  return {
    width: Math.max(0, p.clientWidth - padL - padR),
    scale: layoutW > 0 && rectW > 0 ? rectW / layoutW : 1,
  };
}

function build(p: HTMLElement, text: string): HTMLElement[] {
  p.textContent = "";
  const spans: HTMLElement[] = [];
  const words = text.trim().split(/\s+/);
  words.forEach((word, i) => {
    const s = document.createElement("span");
    s.className = "rag-w";
    s.textContent = word;
    p.appendChild(s);
    spans.push(s);
    if (i < words.length - 1) p.appendChild(document.createTextNode(" "));
  });
  return spans;
}

function spaceWidth(p: HTMLElement, scale: number): number {
  const s = document.createElement("span");
  s.style.cssText = "position:absolute;visibility:hidden;white-space:pre;";
  s.textContent = "\u00a0";
  p.appendChild(s);
  const w = s.getBoundingClientRect().width / scale;
  s.remove();
  return w;
}

function readLines(p: HTMLElement, scale: number): Line[] {
  const spans = Array.from(p.querySelectorAll<HTMLElement>(".rag-w"));
  const out: Line[] = [];
  let cur: Line | null = null;
  let curTop = 0;
  let left = 0;
  let right = 0;
  for (const s of spans) {
    const r = s.getBoundingClientRect();
    if (!cur || Math.abs(r.top - curTop) > r.height * 0.5) {
      cur = { words: [], width: 0 };
      curTop = r.top;
      left = r.left;
      right = r.right;
      out.push(cur);
    }
    cur.words.push(s);
    left = Math.min(left, r.left);
    right = Math.max(right, r.right);
    cur.width = (right - left) / scale;
  }
  return out;
}

/* The ragged edge is whichever side the text is not flush to; in both cases
   the gap is the measure minus the line's own extent. */
function gapOf(line: Line, box: Box): number {
  return Math.max(0, box.width - line.width);
}

function breakParagraph(p: HTMLElement, spans: HTMLElement[], box: Box): void {
  const n = spans.length;
  if (n < 2 || box.width <= 0) return;

  /* measure with wrapping off: a span that breaks across lines returns the
     union of its fragments as one rect */
  p.style.whiteSpace = "nowrap";
  const space = spaceWidth(p, box.scale);
  const widths = spans.map((s) => s.getBoundingClientRect().width / box.scale);
  p.style.whiteSpace = "";

  const cost = new Array<number>(n + 1).fill(Infinity);
  const prev = new Array<number>(n + 1).fill(-1);
  cost[0] = 0;

  for (let i = 0; i < n; i++) {
    if (cost[i] === Infinity) continue;
    let lineW = 0;
    for (let j = i; j < n; j++) {
      lineW += widths[j] + (j > i ? space : 0);
      if (lineW > box.width + 0.05) break;
      const gap = box.width - lineW;
      let c: number;
      if (j === n - 1) {
        c = 0; /* the last line is free */
      } else if (gap < space) {
        c = gap * gap + 16 * space * space; /* too tight: worse than a dent */
      } else {
        c = gap * gap;
      }
      if (cost[i] + c < cost[j + 1]) {
        cost[j + 1] = cost[i] + c;
        prev[j + 1] = i;
      }
    }
  }

  if (prev[n] === -1) return; /* a single word is wider than the column */

  const lines: Array<[number, number]> = [];
  let end = n;
  while (end > 0) {
    const start = prev[end];
    if (start < 0) return;
    lines.unshift([start, end]);
    end = start;
  }

  p.textContent = "";
  lines.forEach(([from, to], li) => {
    for (let k = from; k < to; k++) {
      p.appendChild(spans[k]);
      if (k < to - 1) p.appendChild(document.createTextNode(" "));
    }
    if (li < lines.length - 1) p.appendChild(document.createElement("br"));
  });
}

function fillGaps(p: HTMLElement, slack: number): void {
  const box = boxOf(p);
  const lines = readLines(p, box.scale);
  const font = parseFloat(getComputedStyle(p).fontSize);
  const allowance = Math.min(1, Math.max(0, slack));

  /* at 100% a short line may take up to 1.2 spaces across its gaps and
     0.03 em of tracking — enough to close a dent, not enough to see */
  const maxWordGap = allowance * 1.2 * font * 0.26;
  const maxTrack = allowance * 0.03 * font;
  const safety = 1.0;

  for (let i = 0; i < lines.length - 1; i++) {
    const line = lines[i];
    const words = line.words;
    const gaps = words.length - 1;
    const chars = words.reduce((sum, s) => sum + (s.textContent?.length ?? 0), 0);

    let room = gapOf(line, box) - safety;
    if (room <= 0.5 || chars === 0) continue;

    let wordExtra = 0;
    let trackExtra = 0;

    if (gaps > 0) {
      wordExtra = Math.min(maxWordGap, room / gaps);
      room -= wordExtra * gaps;
    }
    if (room > 0.25) {
      trackExtra = Math.min(maxTrack, room / chars);
    }
    if (wordExtra <= 0 && trackExtra <= 0) continue;

    words.forEach((s, idx) => {
      if (idx < gaps) s.style.marginRight = wordExtra.toFixed(2) + "px";
      if (trackExtra > 0) s.style.letterSpacing = trackExtra.toFixed(3) + "px";
    });
  }
}

/** Lay a paragraph out on a good rag. Re-emits its children from `text`. */
export function setRagParagraph(p: HTMLElement, text: string, options: RagOptions = {}): void {
  /* read the geometry before re-emitting the children */
  const box = boxOf(p);
  if (box.width <= 0) return;
  const spans = build(p, text);
  breakParagraph(p, spans, box);
  fillGaps(p, options.slack ?? 0.8);
}
