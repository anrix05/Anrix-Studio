"use client";

import { useEffect, useRef, useState } from "react";
import { storyContent } from "@/content/story";
import {
  clamp,
  computeViewportMetrics,
  easeOutBack,
  easeOutCubic,
  lerp,
  progressRange,
  ViewportMetrics,
} from "./engine";
import { getPixelRects, PixelIconName } from "./pixelIcons";

function ManifestoIcon({
  name,
  className = "",
}: {
  name: PixelIconName;
  className?: string;
}) {
  const rects = getPixelRects(name);
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 9 9"
      shapeRendering="crispEdges"
      aria-hidden="true"
      className={className}
    >
      {rects.map((r, idx) => (
        <rect
          key={idx}
          x={r.x}
          y={r.y}
          width={1.02}
          height={1.02}
          fill={r.fill}
        />
      ))}
    </svg>
  );
}

interface WordToken {
  kind: "word";
  text: string;
  stone?: boolean;
}

interface IconToken {
  kind: "icon";
  icon: PixelIconName;
  restAngle: number;
}

interface LabelToken {
  kind: "label";
  text: string;
  tone: "sage" | "cream" | "cobalt";
  restAngle: number;
}

type TrackToken = WordToken | IconToken | LabelToken;

const TRACK_TOKENS: TrackToken[] = [
  { kind: "icon", icon: "browser", restAngle: -8 },
  { kind: "word", text: "for" },
  { kind: "word", text: "startups" },
  { kind: "word", text: "and", stone: true },
  { kind: "word", text: "small" },
  { kind: "word", text: "businesses." },
  { kind: "icon", icon: "phone", restAngle: 8 },
  { kind: "word", text: "You" },
  { kind: "word", text: "get" },
  { kind: "word", text: "a" },
  { kind: "word", text: "written" },
  { kind: "word", text: "scope," },
  { kind: "label", text: "scope", tone: "sage", restAngle: -8 },
  { kind: "word", text: "a" },
  { kind: "word", text: "timeline" },
  { kind: "label", text: "timeline", tone: "cream", restAngle: 4 },
  { kind: "word", text: "and", stone: true },
  { kind: "word", text: "a" },
  { kind: "word", text: "price" },
  { kind: "label", text: "price", tone: "cobalt", restAngle: -6 },
  { kind: "word", text: "before", stone: true },
  { kind: "word", text: "work", stone: true },
  { kind: "word", text: "starts.", stone: true },
  { kind: "icon", icon: "brackets", restAngle: 0 },
  { kind: "word", text: "We" },
  { kind: "word", text: "build" },
  { kind: "word", text: "in" },
  { kind: "word", text: "stages" },
  { kind: "word", text: "and", stone: true },
  { kind: "word", text: "show" },
  { kind: "word", text: "you" },
  { kind: "word", text: "working" },
  { kind: "word", text: "progress." },
  { kind: "icon", icon: "server", restAngle: 0 },
  { kind: "word", text: "We" },
  { kind: "word", text: "deploy," },
  { kind: "word", text: "hand" },
  { kind: "word", text: "over" },
  { kind: "word", text: "everything" },
  { kind: "word", text: "and", stone: true },
  { kind: "word", text: "fix" },
  { kind: "word", text: "issues" },
  { kind: "word", text: "after" },
  { kind: "word", text: "launch." },
  { kind: "icon", icon: "check", restAngle: 0 },
];

export function Manifesto() {
  const [reducedMotion, setReducedMotion] = useState(false);

  const sectionRef = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const itemRefs = useRef<(HTMLSpanElement | HTMLDivElement | null)[]>([]);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReducedMotion(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    if (reducedMotion) return;

    const sectionEl = sectionRef.current;
    const trackEl = trackRef.current;
    if (!sectionEl || !trackEl) return;

    let metrics: ViewportMetrics = computeViewportMetrics(
      window.innerWidth,
      window.innerHeight
    );
    let sectionTop = 0;
    let sectionHeight = metrics.H * 8;
    let trackWidth = trackEl.scrollWidth;
    let itemOffsets: number[] = [];

    const measure = () => {
      metrics = computeViewportMetrics(window.innerWidth, window.innerHeight);
      const r = sectionEl.getBoundingClientRect();
      sectionTop = r.top + window.scrollY;
      sectionHeight = sectionEl.offsetHeight;
      trackWidth = trackEl.scrollWidth;
      itemOffsets = itemRefs.current.map((el) => (el ? el.offsetLeft : 0));
    };

    measure();
    document.fonts?.ready.then(() => measure());
    window.addEventListener("resize", measure);

    const revealStarts: (number | null)[] = itemRefs.current.map(() => null);
    let sy = window.scrollY;
    let lastTs = performance.now();
    let isVisible = false;
    let rafId = 0;

    const io = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry) {
          isVisible = entry.isIntersecting;
          if (isVisible && rafId === 0) {
            lastTs = performance.now();
            rafId = requestAnimationFrame(tick);
          }
        }
      },
      { rootMargin: "200px 0px" }
    );
    io.observe(sectionEl);

    const tick = (now: number) => {
      rafId = 0;
      const dt = Math.min(now - lastTs, 50);
      lastTs = now;

      const targetSy = window.scrollY;
      if (Math.abs(targetSy - sy) > metrics.H * 1.5) {
        sy = targetSy;
      } else {
        const sySmooth = metrics.isMobile ? 0.22 : 0.06;
        const syK = 1 - (1 - sySmooth) ** (dt / 16.67);
        sy += (targetSy - sy) * syK;
        if (Math.abs(targetSy - sy) < 0.25) sy = targetSy;
      }

      const denom = Math.max(sectionHeight - metrics.H, 1);
      const mp = clamp((sy - sectionTop) / denom, 0, 1);

      const startX = metrics.isMobile ? metrics.W * 0.08 : metrics.W * 0.06;
      const endX = -(trackWidth - metrics.W * 0.9);
      const x = lerp(startX, Math.min(startX, endX), mp);

      trackEl.style.transform = `translate3d(${x}px, -50%, 0)`;

      const inNearViewport = sectionTop - sy <= metrics.H * 1.2;
      const triggerEdge = metrics.W * (metrics.isMobile ? 0.92 : 0.86);

      itemRefs.current.forEach((el, idx) => {
        if (!el) return;
        const leftOnScreen = (itemOffsets[idx] ?? 0) + x;
        if (inNearViewport && leftOnScreen <= triggerEdge && revealStarts[idx] === null) {
          revealStarts[idx] = now;
        }
        const start = revealStarts[idx];
        const elapsed = start !== null ? (now - start) / 1000 : -1;

        const kind = el.dataset.kind;
        if (kind === "word") {
          const chars = el.querySelectorAll<HTMLSpanElement>("[data-char]");
          chars.forEach((ch, cIdx) => {
            if (elapsed < 0) {
              ch.style.opacity = "0";
              ch.style.transform = "translate3d(0, 0.55em, 0) rotate(14deg)";
            } else {
              const t = easeOutCubic(
                progressRange(elapsed, cIdx * 0.035, cIdx * 0.035 + 0.5)
              );
              ch.style.opacity = String(t);
              ch.style.transform = `translate3d(0, ${(1 - t) * 0.55}em, 0) rotate(${(1 - t) * 14}deg)`;
            }
          });
        } else {
          const rest = Number(el.dataset.rest ?? 0);
          if (elapsed < 0.12) {
            el.style.opacity = "0";
            el.style.transform = `rotate(-14deg) scale(0)`;
          } else {
            const t = progressRange(elapsed, 0.12, 0.62);
            const s = easeOutBack(t, 1.15);
            const angle = lerp(-14, rest, easeOutCubic(t));
            el.style.opacity = "1";
            el.style.transform = `rotate(${angle}deg) scale(${s})`;
          }
        }
      });

      if (isVisible) {
        rafId = requestAnimationFrame(tick);
      }
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      io.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, [reducedMotion]);

  if (reducedMotion) {
    return (
      <section id="manifesto" className="bg-ink text-cream py-16 md:py-24">
        <div className="mx-auto max-w-[1120px] px-5 sm:px-8 space-y-6">
          <p className="font-body text-[13px] font-semibold uppercase tracking-[0.08em] text-stone">
            How we build
          </p>
          <div className="space-y-4 max-w-[46ch]">
            {storyContent.manifesto.paragraphs.map((p) => (
              <p
                key={p}
                className="font-heading text-2xl sm:text-3xl font-semibold text-cream leading-[1.25]"
              >
                {p}
              </p>
            ))}
          </div>
        </div>
      </section>
    );
  }

  let refIdx = 0;

  const renderAnimatedWord = (text: string, isStone?: boolean) => {
    const myIdx = refIdx++;
    return (
      <span
        key={`mw-${myIdx}`}
        ref={(el) => {
          itemRefs.current[myIdx] = el;
        }}
        data-kind="word"
        className={`inline-block whitespace-nowrap ${isStone ? "text-stone" : "text-cream"}`}
      >
        {[...text].map((ch, cIdx) => (
          <span
            key={cIdx}
            data-char=""
            className="inline-block origin-bottom-left"
          >
            {ch}
          </span>
        ))}
      </span>
    );
  };

  const renderLabel = (
    text: string,
    tone: "sage" | "cream" | "cobalt",
    restAngle: number,
    extraClass = ""
  ) => {
    const myIdx = refIdx++;
    const toneClass =
      tone === "cobalt"
        ? "bg-cobalt text-white"
        : tone === "sage"
          ? "bg-sage text-ink"
          : "bg-cream text-ink";
    return (
      <span
        key={`ml-${myIdx}`}
        ref={(el) => {
          itemRefs.current[myIdx] = el;
        }}
        data-kind="label"
        data-rest={restAngle}
        className={`inline-block rounded-[4px] font-body font-semibold whitespace-nowrap ${toneClass} ${extraClass}`}
        style={{ fontSize: "0.24em", padding: "0.3em 0.6em" }}
      >
        {text}
      </span>
    );
  };

  return (
    <section
      ref={sectionRef}
      id="manifesto"
      className="manifesto-root bg-ink text-cream relative"
      style={{ ["--pk" as string]: "#FFF4DC" }}
    >
      {/* Screen-reader and crawler text */}
      <p className="sr-only">{storyContent.manifesto.fullText}</p>

      {/* No-JS static fallback */}
      <div className="manifesto-nojs py-16 md:py-24">
        <div className="mx-auto max-w-[1120px] px-5 sm:px-8 space-y-6">
          <p className="font-body text-[13px] font-semibold uppercase tracking-[0.08em] text-stone">
            How we build
          </p>
          <div className="space-y-4 max-w-[46ch]">
            {storyContent.manifesto.paragraphs.map((p) => (
              <p
                key={p}
                className="font-heading text-2xl sm:text-3xl font-semibold text-cream leading-[1.25]"
              >
                {p}
              </p>
            ))}
          </div>
        </div>
      </div>

      {/* Motion sticky track */}
      <div
        aria-hidden="true"
        className="manifesto-motion-only sticky top-0 h-screen w-full overflow-hidden"
      >
        <div
          ref={trackRef}
          className="absolute left-0 top-1/2 flex flex-row items-center whitespace-nowrap font-heading font-semibold text-cream"
          style={{
            fontSize: "var(--mfs, 56px)",
            letterSpacing: "-0.025em",
            gap: "calc(var(--mfs, 56px) * 0.32)",
          }}
        >
          {/* 1. Intro two rows + nearby labels */}
          <div className="relative flex flex-col gap-1 pr-2">
            <div className="mb-1">
              {renderLabel("Mumbai, India", "sage", -6)}
            </div>
            <div className="flex items-baseline" style={{ gap: "0.28em" }}>
              {renderAnimatedWord("We", true)}
              {renderAnimatedWord("build", true)}
              {renderAnimatedWord("websites,")}
            </div>
            <div className="flex items-baseline" style={{ gap: "0.28em" }}>
              {renderAnimatedWord("mobile")}
              {renderAnimatedWord("apps")}
              {renderAnimatedWord("and", true)}
              {renderAnimatedWord("web")}
              {renderAnimatedWord("apps")}
            </div>
            <div className="mt-1">
              {renderLabel("React Native", "cream", -4)}
            </div>
          </div>

          {/* 2..7. Remaining tokens */}
          {TRACK_TOKENS.map((tok, idx) => {
            if (tok.kind === "word") {
              return renderAnimatedWord(tok.text, tok.stone);
            }
            if (tok.kind === "label") {
              return renderLabel(tok.text, tok.tone, tok.restAngle);
            }
            const myIdx = refIdx++;
            return (
              <span
                key={`mi-${idx}`}
                ref={(el) => {
                  itemRefs.current[myIdx] = el;
                }}
                data-kind="icon"
                data-rest={tok.restAngle}
                className="inline-flex items-center justify-center shrink-0"
                style={{ width: "1.1em", height: "1.1em" }}
              >
                <ManifestoIcon name={tok.icon} className="w-full h-full" />
              </span>
            );
          })}

          <div className="shrink-0 w-[30vw]" />
        </div>
      </div>
    </section>
  );
}

