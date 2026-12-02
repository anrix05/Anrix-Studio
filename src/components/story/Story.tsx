"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { siteContent } from "@/content/site";
import { servicesContent } from "@/content/services";
import { processContent } from "@/content/process";
import { workContent } from "@/content/projects";
import { storyContent } from "@/content/story";
import { ArrowRightIcon } from "@/components/Icons";
import { Hero as StaticHero } from "@/components/sections/Hero";
import {
  CARD_INERTIA_BASE,
  CARD_INERTIA_STEP,
  LOAD_TIMINGS,
  PANEL_SMOOTHING,
  SCROLL_SMOOTHING,
  STORY_PHASES,
  WHEEL_SLOTS_TURN,
} from "./constants";
import {
  applyCssMetrics,
  CardPose,
  clamp,
  computeViewportMetrics,
  easeInOutCubic,
  easeOutBack,
  easeOutCubic,
  evaluateCursorFlight,
  getFanPose,
  getPilePose,
  getScatterPose,
  getWheelPose,
  glideBezier,
  lerp,
  progressRange,
  ViewportMetrics,
} from "./engine";
import { getPixelRects, PixelIconName } from "./pixelIcons";

interface DeckCard {
  kind: "service" | "step" | "project";
  label: string;
  number: string;
  title: string;
  screenshotSrc?: string;
  screenshotAlt?: string;
}

function PixelIconSvg({
  name,
  className = "",
}: {
  name: PixelIconName;
  className?: string;
}) {
  const rects = useMemo(() => getPixelRects(name), [name]);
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

export function Story() {
  const [reducedMotion, setReducedMotion] = useState(false);

  const storyRef = useRef<HTMLElement>(null);
  const heroHeaderRef = useRef<HTMLElement>(null);
  const heroBlockRef = useRef<HTMLDivElement>(null);
  const heroLabelRef = useRef<HTMLParagraphElement>(null);
  const heroSubRef = useRef<HTMLParagraphElement>(null);
  const heroButtonsRef = useRef<HTMLDivElement>(null);
  const wordRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const staticIconRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const flyingCursorRef = useRef<HTMLSpanElement>(null);
  const cardRefs = useRef<(HTMLDivElement | null)[]>([]);
  const stageBlockRef = useRef<HTMLDivElement>(null);
  const stageWordRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const stageChipRef = useRef<HTMLSpanElement>(null);
  const stageSubRef = useRef<HTMLParagraphElement>(null);
  const stageCtaRef = useRef<HTMLSpanElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const panelContentRef = useRef<HTMLDivElement>(null);
  const deviceGroupRef = useRef<HTMLDivElement>(null);
  const panelButtonRef = useRef<HTMLSpanElement>(null);
  const panelWordRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const blackoutRef = useRef<HTMLDivElement>(null);

  const deck = useMemo<DeckCard[]>(() => {
    const cards: DeckCard[] = [
      ...servicesContent.items.map((s) => ({
        kind: "service" as const,
        label: "SERVICE",
        number: s.number,
        title: s.title,
      })),
      ...processContent.steps.map((p) => ({
        kind: "step" as const,
        label: "STEP",
        number: p.number,
        title: p.title,
      })),
      ...workContent.projects.slice(0, 4).map((proj, idx) => ({
        kind: "project" as const,
        label: "WORK",
        number: String(idx + 1).padStart(2, "0"),
        title: proj.name,
        screenshotSrc: proj.screenshot.src,
        screenshotAlt: proj.screenshot.alt,
      })),
    ];
    return cards;
  }, []);

  const hasProjects = workContent.projects.length > 0;

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const updateReduced = () => {
      setReducedMotion(mq.matches);
      if (mq.matches) {
        document.documentElement.dataset.headerMode = "solid";
      }
    };
    updateReduced();
    mq.addEventListener("change", updateReduced);
    return () => mq.removeEventListener("change", updateReduced);
  }, []);

  useEffect(() => {
    if (reducedMotion) return;

    const storyEl = storyRef.current;
    if (!storyEl) return;

    let metrics: ViewportMetrics = computeViewportMetrics(
      window.innerWidth,
      window.innerHeight
    );
    applyCssMetrics(metrics);

    // Cached measurements updated only on load/fonts.ready/resize
    let storyTop = 0;
    let storyHeight = metrics.H * 14;
    let heroBlockBottomOffset = metrics.H * 0.65;
    let fanExtraY = 0;
    let slotPositions: { x: number; y: number }[] = storyContent.heroWords.map(
      () => ({ x: metrics.gx, y: metrics.H * 0.25 })
    );
    let zoomOriginX = metrics.W * 0.5;
    let zoomOriginY = metrics.H * 0.55;
    let zoomFinalScale = 18;

    const measureAll = () => {
      metrics = computeViewportMetrics(window.innerWidth, window.innerHeight);
      applyCssMetrics(metrics);

      const storyRect = storyEl.getBoundingClientRect();
      storyTop = storyRect.top + window.scrollY;
      storyHeight = storyEl.offsetHeight;

      if (heroBlockRef.current) {
        const block = heroBlockRef.current;
        const heroTop = block.offsetTop;
        const heroHeight = block.offsetHeight;
        heroBlockBottomOffset = heroTop + heroHeight;

        const blockRight = block.offsetLeft + block.offsetWidth;
        // Check if hero fan cards overlap hero text/buttons
        let neededExtraY = 0;
        for (let i = 0; i < 4; i++) {
          const pose = getFanPose(i, metrics, 0);
          const rad = (pose.rot * Math.PI) / 180;
          const halfH =
            (metrics.ch * 0.5) * Math.abs(Math.cos(rad)) +
            (metrics.cw * 0.5) * Math.abs(Math.sin(rad));
          const halfW =
            (metrics.cw * 0.5) * Math.abs(Math.cos(rad)) +
            (metrics.ch * 0.5) * Math.abs(Math.sin(rad));
          const cardLeft = pose.x - halfW;
          const cardTop = pose.y - halfH;
          if (cardLeft < blockRight + 12 && cardTop < heroBlockBottomOffset + 20) {
            neededExtraY = Math.max(
              neededExtraY,
              heroBlockBottomOffset + 20 - cardTop
            );
          }
        }
        fanExtraY = neededExtraY;
      }

      const heroHeaderRect = heroHeaderRef.current?.getBoundingClientRect();
      slotPositions = wordRefs.current.map((el) => {
        if (!el) return { x: metrics.gx, y: metrics.H * 0.25 };
        const r = el.getBoundingClientRect();
        const originLeft = heroHeaderRect ? heroHeaderRect.left : 0;
        const originTop = heroHeaderRect ? heroHeaderRect.top : 0;
        return {
          x: r.left - originLeft + r.width / 2,
          y: r.top - originTop + r.height / 2,
        };
      });

      if (panelButtonRef.current && panelRef.current) {
        const pRect = panelRef.current.getBoundingClientRect();
        const bRect = panelButtonRef.current.getBoundingClientRect();
        if (bRect.width > 0 && bRect.height > 0 && pRect.width > 0) {
          zoomOriginX = bRect.left - pRect.left + bRect.width / 2;
          zoomOriginY = bRect.top - pRect.top + bRect.height / 2;
          zoomFinalScale =
            1.15 * Math.max(metrics.W / bRect.width, metrics.H / bRect.height);
        }
      }
    };

    measureAll();
    document.fonts?.ready.then(() => {
      measureAll();
    });

    const onResize = () => measureAll();
    window.addEventListener("resize", onResize);

    // State for rAF loop
    let sy = window.scrollY;
    let lastTs = performance.now();
    const mountTs = performance.now();
    let isVisible = true;
    let rafId = 0;

    // Displayed card poses for inertia
    const displayedCards: CardPose[] = deck.map((_, i) =>
      getFanPose(i, metrics, fanExtraY)
    );
    let panelDisplay = 0;
    let stageRevealStart: number | null = null;
    let panelRevealStart: number | null = null;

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
    io.observe(storyEl);

    const tick = (now: number) => {
      rafId = 0;
      const dt = Math.min(now - lastTs, 50);
      lastTs = now;
      const tSec = (now - mountTs) / 1000;

      // Smooth scroll value (snap on large anchor jumps)
      const targetSy = window.scrollY;
      if (Math.abs(targetSy - sy) > metrics.H * 1.5) {
        sy = targetSy;
      } else {
        const scrollSmooth = metrics.isMobile ? 0.22 : SCROLL_SMOOTHING;
        const syK = 1 - (1 - scrollSmooth) ** (dt / 16.67);
        sy += (targetSy - sy) * syK;
        if (Math.abs(targetSy - sy) < 0.25) sy = targetSy;
      }

      const denom = Math.max(storyHeight - metrics.H, 1);
      const p = clamp((sy - storyTop) / denom, 0, 1);
      const navPx = metrics.isMobile ? 56 : 86 * metrics.n;

      // 1. Hero block scroll fade
      const blockBottomY = heroBlockBottomOffset - (sy - storyTop);
      const scrollHeroOpacity = clamp(
        (blockBottomY - (navPx + 24)) / (0.35 * metrics.H),
        0,
        1
      );
      const loadHeroFade = easeOutCubic(
        progressRange(tSec, LOAD_TIMINGS.heroTextStart, LOAD_TIMINGS.heroTextEnd)
      );

      if (heroLabelRef.current) {
        heroLabelRef.current.style.opacity = String(loadHeroFade);
      }
      if (heroSubRef.current) {
        heroSubRef.current.style.opacity = String(loadHeroFade);
      }
      if (heroButtonsRef.current) {
        heroButtonsRef.current.style.opacity = String(loadHeroFade);
        heroButtonsRef.current.style.pointerEvents =
          scrollHeroOpacity < 0.1 || loadHeroFade < 0.1 ? "none" : "auto";
      }
      if (heroBlockRef.current) {
        heroBlockRef.current.style.opacity = String(scrollHeroOpacity);
      }
      if (heroHeaderRef.current) {
        heroHeaderRef.current.style.opacity = String(scrollHeroOpacity);
      }

      // 2. Flying cursor & hero word-by-word assembly
      if (flyingCursorRef.current) {
        if (
          tSec < LOAD_TIMINGS.cursorFlyStart ||
          tSec > LOAD_TIMINGS.cursorSettleEnd
        ) {
          flyingCursorRef.current.style.opacity = "0";
        } else if (tSec <= LOAD_TIMINGS.cursorFlyEnd) {
          const slot0 = slotPositions[0] ?? { x: metrics.gx, y: metrics.H * 0.25 };
          const pos = evaluateCursorFlight(tSec, slot0.x, slot0.y, metrics);
          flyingCursorRef.current.style.opacity = "1";
          flyingCursorRef.current.style.transform = `translate3d(${pos.x - metrics.ic * 0.5}px, ${pos.y - metrics.ic * 0.5}px, 0) rotate(${pos.angleDeg * 0.35}deg)`;
        } else {
          const settleT = progressRange(
            tSec,
            LOAD_TIMINGS.cursorFlyEnd,
            LOAD_TIMINGS.cursorSettleEnd
          );
          const slot0 = slotPositions[0] ?? { x: metrics.gx, y: metrics.H * 0.25 };
          const scale = lerp(1, 0.6, settleT);
          flyingCursorRef.current.style.opacity = String(1 - settleT);
          flyingCursorRef.current.style.transform = `translate3d(${slot0.x - metrics.ic * 0.5}px, ${slot0.y - metrics.ic * 0.5}px, 0) scale(${scale})`;
        }
      }

      storyContent.heroWords.forEach((_, idx) => {
        const wordEl = wordRefs.current[idx];
        const iconEl = staticIconRefs.current[idx];
        const morphStart = LOAD_TIMINGS.morphStart + idx * LOAD_TIMINGS.morphStep;
        const morphT = progressRange(
          tSec,
          morphStart,
          morphStart + LOAD_TIMINGS.morphStep
        );

        if (wordEl) {
          if (morphT <= 0.32) {
            wordEl.style.clipPath = "inset(0 100% 0 0)";
            wordEl.style.opacity = "0";
          } else {
            const wipe = easeOutCubic(progressRange(morphT, 0.32, 0.9));
            wordEl.style.clipPath = `inset(0 ${(1 - wipe) * 100}% 0 0)`;
            wordEl.style.opacity = "1";
          }
        }

        if (iconEl) {
          const slot = slotPositions[idx] ?? { x: 0, y: 0 };
          let popScale = 0;
          let popOpacity = 0;

          if (idx === 0) {
            if (tSec >= LOAD_TIMINGS.cursorFlyEnd) {
              popScale = 1;
              popOpacity = 1;
            }
          } else {
            const popStart =
              LOAD_TIMINGS.iconPopBase +
              LOAD_TIMINGS.iconPopOffset +
              (idx - 1) * LOAD_TIMINGS.iconPopStagger;
            if (tSec >= popStart) {
              const sT = progressRange(
                tSec,
                popStart,
                popStart + LOAD_TIMINGS.iconPopScaleDuration
              );
              const fT = progressRange(
                tSec,
                popStart,
                popStart + LOAD_TIMINGS.iconPopFadeDuration
              );
              popScale = easeOutBack(sT, 1.15);
              popOpacity = fT;
            }
          }

          if (morphT <= 0) {
            iconEl.style.opacity = String(popOpacity);
            iconEl.style.transform = `translate3d(${slot.x - metrics.ic * 0.5}px, ${slot.y - metrics.ic * 0.5}px, 0) scale(${popScale})`;
          } else if (morphT < 1) {
            const firstHalf = progressRange(morphT, 0, 0.45);
            const secondHalf = progressRange(morphT, 0.45, 0.95);
            const sx = lerp(1, 1.25, firstHalf);
            const syIcon = lerp(1, 0.16, firstHalf);
            const rot = lerp(0, -28, firstHalf) + lerp(0, -62, secondHalf);
            const op = 1 - secondHalf;
            iconEl.style.opacity = String(op);
            iconEl.style.transform = `translate3d(${slot.x - metrics.ic * 0.5}px, ${slot.y - metrics.ic * 0.5}px, 0) rotate(${rot}deg) scale(${sx}, ${syIcon})`;
          } else {
            iconEl.style.opacity = "0";
          }
        }
      });

      // 3. Cards poses & inertia
      const N = deck.length;
      const scatterT = easeInOutCubic(
        progressRange(p, STORY_PHASES.scatterStart, STORY_PHASES.scatterEnd)
      );
      const pileT = easeInOutCubic(
        progressRange(p, STORY_PHASES.pileStart, STORY_PHASES.pileEnd)
      );
      const wheelFanT = glideBezier(
        progressRange(p, STORY_PHASES.wheelFanStart, STORY_PHASES.wheelFanEnd)
      );
      const wheelTurnT = easeInOutCubic(
        progressRange(p, STORY_PHASES.wheelTurnStart, STORY_PHASES.wheelTurnEnd)
      );
      const rotSlots = -WHEEL_SLOTS_TURN * wheelTurnT;

      let allCardsSettled = p >= STORY_PHASES.wheelTurnEnd;

      deck.forEach((_, i) => {
        const fan = getFanPose(i, metrics, fanExtraY);
        const scatter = getScatterPose(i, metrics);
        const pile = getPilePose(i, metrics);
        const wheel = getWheelPose(i, N, rotSlots, metrics);

        let target: CardPose;
        if (p < STORY_PHASES.pileStart) {
          target = {
            x: lerp(fan.x, scatter.x, scatterT),
            y: lerp(fan.y, scatter.y, scatterT),
            rot: lerp(fan.rot, scatter.rot, scatterT),
            opacity: lerp(fan.opacity, scatter.opacity, scatterT),
          };
        } else if (p < STORY_PHASES.wheelFanStart) {
          target = {
            x: lerp(scatter.x, pile.x, pileT),
            y: lerp(scatter.y, pile.y, pileT),
            rot: lerp(scatter.rot, pile.rot, pileT),
            opacity: lerp(scatter.opacity, pile.opacity, pileT),
          };
        } else {
          target = {
            x: lerp(pile.x, wheel.x, wheelFanT),
            y: lerp(pile.y, wheel.y, wheelFanT),
            rot: lerp(pile.rot, wheel.rot, wheelFanT),
            opacity: lerp(pile.opacity, wheel.opacity, wheelFanT),
          };
        }

        // Apply load rise on first 4 cards
        let riseOffsetY = 0;
        let riseOffsetRot = 0;
        if (i < 4) {
          const riseStart = LOAD_TIMINGS.cardRiseStarts[i];
          const riseT = easeOutBack(
            progressRange(
              tSec,
              riseStart,
              riseStart + LOAD_TIMINGS.cardRiseDuration
            ),
            1.15
          );
          const startY = metrics.H + metrics.cw * 1.2;
          riseOffsetY = lerp(startY - target.y, 0, riseT);
          riseOffsetRot = lerp(8, 0, riseT);
        }

        const cur = displayedCards[i];
        if (p < 0.002) {
          cur.x = target.x;
          cur.y = target.y;
          cur.rot = target.rot;
          cur.opacity = target.opacity;
        } else {
          const inertiaBase = metrics.isMobile ? 0.16 : CARD_INERTIA_BASE;
          const w = inertiaBase + (i % 4) * CARD_INERTIA_STEP;
          const k = 1 - (1 - w) ** (dt / 16.67);
          cur.x += (target.x - cur.x) * k;
          cur.y += (target.y - cur.y) * k;
          cur.rot += (target.rot - cur.rot) * k;
          cur.opacity += (target.opacity - cur.opacity) * k;
        }

        if (
          Math.abs(target.x - cur.x) > 3 ||
          Math.abs(target.y - cur.y) > 3 ||
          Math.abs(target.rot - cur.rot) > 1
        ) {
          allCardsSettled = false;
        }

        const cardEl = cardRefs.current[i];
        if (cardEl) {
          const finalX = cur.x - metrics.cw * 0.5;
          const finalY = cur.y - metrics.ch * 0.5 + riseOffsetY;
          const finalRot = cur.rot + riseOffsetRot;
          cardEl.style.opacity = String(clamp(cur.opacity, 0, 1));
          cardEl.style.transform = `translate3d(${finalX}px, ${finalY}px, 0) rotate(${finalRot}deg)`;
        }
      });

      // 4. Stage headline block fade & reveal
      const stageBlockOp = progressRange(
        p,
        STORY_PHASES.stageLabelStart,
        STORY_PHASES.stageLabelEnd
      );
      if (p < STORY_PHASES.stageLabelStart) {
        stageRevealStart = null;
      } else if (stageRevealStart === null) {
        stageRevealStart = now;
      }

      if (stageBlockRef.current) {
        stageBlockRef.current.style.opacity = String(stageBlockOp);
      }
      const srElapsed = stageRevealStart !== null ? (now - stageRevealStart) / 1000 : 0;
      stageWordRefs.current.forEach((el, idx) => {
        if (!el) return;
        const wt = easeOutCubic(progressRange(srElapsed, idx * 0.11, idx * 0.11 + 0.55));
        el.style.opacity = String(wt);
        el.style.transform = `translate3d(0, ${(1 - wt) * 0.35}em, 0)`;
      });
      if (stageChipRef.current) {
        const chipDelay = storyContent.stage.line1BeforeChip.length * 0.11;
        const ctChip = easeOutCubic(progressRange(srElapsed, chipDelay, chipDelay + 0.55));
        stageChipRef.current.style.opacity = String(ctChip);
        stageChipRef.current.style.transform = `translate3d(0, ${(1 - ctChip) * 0.35}em, 0)`;
      }
      if (stageSubRef.current) {
        const st = easeOutCubic(progressRange(srElapsed, 0.7, 1.2));
        stageSubRef.current.style.opacity = String(st);
        stageSubRef.current.style.transform = `translate3d(0, ${(1 - st) * 8}px, 0)`;
      }
      if (stageCtaRef.current) {
        const ct = easeOutCubic(progressRange(srElapsed, 0.85, 1.35));
        stageCtaRef.current.style.opacity = String(ct);
        stageCtaRef.current.style.transform = `translate3d(0, ${(1 - ct) * 8}px, 0)`;
      }

      // 5. Gated zoom panel
      const rawPanelTarget = easeInOutCubic(
        progressRange(p, STORY_PHASES.panelStart, STORY_PHASES.panelEnd)
      );
      const panelTarget = allCardsSettled ? rawPanelTarget : 0;
      const panelSmooth = metrics.isMobile ? 0.2 : PANEL_SMOOTHING;
      const panelK = 1 - (1 - panelSmooth) ** (dt / 16.67);
      panelDisplay += (panelTarget - panelDisplay) * panelK;
      if (Math.abs(panelTarget - panelDisplay) < 0.002) panelDisplay = panelTarget;

      // Small window insets
      const winW = metrics.isMobile ? 42 : 17;
      const winH = metrics.isMobile ? 16 : 20;
      const centerOffset = metrics.isMobile ? -6 : -12; // % above middle
      const topInsetBase = 50 + centerOffset - winH / 2;
      const bottomInsetBase = 100 - (topInsetBase + winH);
      const sideInsetBase = (100 - winW) / 2;

      const topInset = lerp(topInsetBase, 0, panelDisplay);
      const bottomInset = lerp(bottomInsetBase, 0, panelDisplay);
      const sideInset = lerp(sideInsetBase, 0, panelDisplay);
      const radiusPx = lerp(8, 0, panelDisplay);

      // Zoom into cobalt button (p 0.88 -> 0.97)
      const zoomGate = clamp((panelDisplay - 0.9) / 0.1, 0, 1);
      const rawZoom = progressRange(p, STORY_PHASES.zoomStart, STORY_PHASES.zoomEnd);
      const q = rawZoom ** 1.6 * zoomGate;
      const zoomScale = 1 + q * q * (zoomFinalScale - 1);

      if (panelRef.current) {
        panelRef.current.style.opacity = panelDisplay > 0.005 ? "1" : "0";
        panelRef.current.style.clipPath = `inset(${topInset}% ${sideInset}% ${bottomInset}% ${sideInset}% round ${radiusPx}px)`;
        panelRef.current.style.transformOrigin = `${zoomOriginX}px ${zoomOriginY}px`;
        panelRef.current.style.transform = `scale(${zoomScale})`;
      }

      if (panelContentRef.current) {
        const contentScale = lerp(1.18, 1, panelDisplay);
        panelContentRef.current.style.transform = `scale(${contentScale})`;
      }

      // Device group scale, yaw & bob
      if (deviceGroupRef.current) {
        const devScale = lerp(0.5, 1, panelDisplay);
        const yawT = progressRange(
          p,
          STORY_PHASES.deviceYawStart,
          STORY_PHASES.deviceYawEnd
        );
        const yawDeg = lerp(-10, 10, yawT);
        const bobPx =
          p >= STORY_PHASES.deviceYawStart
            ? Math.sin(tSec * 1.6) * 6 * metrics.n
            : 0;
        deviceGroupRef.current.style.transform = `translate3d(-50%, calc(-50% + ${bobPx}px), 0) perspective(900px) rotateY(${yawDeg}deg) scale(${devScale})`;
      }

      // Panel words reveal when full
      if (panelDisplay < 0.85) {
        panelRevealStart = null;
      } else if (panelDisplay >= 0.98 && panelRevealStart === null) {
        panelRevealStart = now;
      }
      const prElapsed = panelRevealStart !== null ? (now - panelRevealStart) / 1000 : 0;
      const panelWordStarts = [0, 0.12, 0.24, 0.36, 0.6, 0.72, 0.84, 0.96, 1.08, 1.2];
      panelWordRefs.current.forEach((el, idx) => {
        if (!el) return;
        const start = panelWordStarts[idx] ?? 0;
        const wt = easeOutCubic(progressRange(prElapsed, start, start + 0.6));
        el.style.opacity = String(wt);
        el.style.transform = `translate3d(0, ${(1 - wt) * 0.3}em, 0)`;
      });

      // Blackout layer
      if (blackoutRef.current) {
        const blackOp = progressRange(q, 0.45, 0.85);
        blackoutRef.current.style.opacity = String(blackOp);
      }

      if (isVisible) {
        rafId = requestAnimationFrame(tick);
      }
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      io.disconnect();
      window.removeEventListener("resize", onResize);
    };
  }, [deck, reducedMotion]);

  if (reducedMotion) {
    return (
      <section id="story" className="bg-cream pt-20">
        <StaticHero />
      </section>
    );
  }

  let stageWordIdx = 0;

  return (
    <section
      ref={storyRef}
      id="story"
      className="story-root relative bg-cream"
    >
      {/* No-JS static fallback */}
      <div className="story-nojs pt-20">
        <StaticHero />
      </div>

      {/* Hero (scrolls away 1:1) */}
      <header
        ref={heroHeaderRef}
        className="story-motion-only absolute top-0 left-0 w-full h-screen z-[9] pointer-events-none"
      >
        {/* Flying cursor icon + per-word static icons (scoped to hero header) */}
        <span
          ref={flyingCursorRef}
          aria-hidden="true"
          className="absolute top-0 left-0 z-[10] pointer-events-none opacity-0"
          style={{ width: "var(--ic, 44px)", height: "var(--ic, 44px)" }}
        >
          <PixelIconSvg name="cursor" className="w-full h-full" />
        </span>

        {storyContent.heroWords.map((word, idx) => (
          <span
            key={`icon-${word.text}`}
            ref={(el) => {
              staticIconRefs.current[idx] = el;
            }}
            aria-hidden="true"
            className="absolute top-0 left-0 z-[10] pointer-events-none opacity-0"
            style={{ width: "var(--ic, 44px)", height: "var(--ic, 44px)" }}
          >
            <PixelIconSvg name={word.icon} className="w-full h-full" />
          </span>
        ))}
        <div
          ref={heroBlockRef}
          className="story-hero-block absolute"
          style={{
            left: "var(--gx, 24px)",
            maxWidth: "calc(min(1120px, 100vw - 2 * var(--gx, 24px)) * 8 / 12)",
          }}
        >
          <p ref={heroLabelRef} className="section-label mb-4">
            {siteContent.hero.label}
          </p>

          <h1
            className="font-heading font-semibold text-ink"
            style={{
              fontSize: "var(--hfs, clamp(2.5rem, 6vw, 4.5rem))",
              lineHeight: 1.02,
              letterSpacing: "-0.025em",
              maxWidth: "8.4em",
            }}
          >
            {storyContent.heroWords.map((word, idx) => (
              <span key={word.text}>
                <span
                  ref={(el) => {
                    wordRefs.current[idx] = el;
                  }}
                  className={`inline-block ${word.highlight ? "text-cobalt" : ""}`}
                >
                  {word.text}
                </span>
                {idx < storyContent.heroWords.length - 1 ? " " : ""}
              </span>
            ))}
          </h1>

          <p
            ref={heroSubRef}
            className="mt-5 text-muted text-[18px] leading-[1.6] max-w-[34em]"
          >
            {siteContent.hero.subheading}
          </p>

          <div
            ref={heroButtonsRef}
            className="mt-7 flex flex-wrap items-center gap-4 pointer-events-auto"
          >
            <Link
              href="#contact"
              className="font-body text-base font-semibold bg-cobalt text-white hover:bg-cobalt-hover px-6 min-h-[44px] inline-flex items-center justify-center gap-2 rounded-[6px]"
            >
              <span>{siteContent.hero.primaryCta}</span>
              <ArrowRightIcon />
            </Link>
            {hasProjects && (
              <Link
                href="#work"
                className="font-body text-base font-semibold border-[1.5px] border-ink text-ink hover:bg-ink hover:text-cream px-6 min-h-[44px] inline-flex items-center justify-center rounded-[6px]"
              >
                {siteContent.hero.secondaryCta}
              </Link>
            )}
          </div>
        </div>
      </header>

      {/* Pinned Stage (100vh / 100svh) */}
      <div
        aria-hidden="true"
        className="story-motion-only story-pinned sticky top-0 w-full overflow-hidden bg-cream"
      >
        {/* Cards layer (z 2) */}
        <div className="absolute inset-0 z-[2] pointer-events-none">
          {deck.map((card, i) => (
            <div
              key={`${card.kind}-${card.number}-${card.title}`}
              ref={(el) => {
                cardRefs.current[i] = el;
              }}
              className={`absolute top-0 left-0 rounded-[8px] flex flex-col justify-between overflow-hidden ${
                card.kind === "service"
                  ? "bg-sage border border-line"
                  : card.kind === "step"
                    ? "bg-cream border border-ink"
                    : "bg-cream border border-line"
              }`}
              style={{
                width: "var(--cw, 180px)",
                height: "calc(var(--cw, 180px) * 1.32)",
              }}
            >
              {card.kind === "project" && card.screenshotSrc ? (
                <>
                  <div className="flex-1 overflow-hidden">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={card.screenshotSrc}
                      alt={card.screenshotAlt ?? card.title}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="bg-cream border-t border-line px-3 py-2">
                    <p className="font-body text-xs font-semibold text-ink truncate">
                      {card.title}
                    </p>
                  </div>
                </>
              ) : (
                <div className="p-4 flex flex-col justify-between h-full">
                  <div className="flex items-start justify-between">
                    <span className="font-body text-[13px] font-semibold uppercase tracking-[0.08em] text-muted">
                      {card.label}
                    </span>
                  </div>
                  <div
                    className={`font-heading font-bold leading-none ${
                      card.kind === "step" ? "text-cobalt" : "text-ink"
                    }`}
                    style={{ fontSize: "calc(var(--cw, 180px) * 0.3)" }}
                  >
                    {card.number}
                  </div>
                  <p
                    className="font-body font-semibold text-ink leading-tight"
                    style={{
                      fontSize: "max(14px, calc(var(--cw, 180px) * 0.12))",
                    }}
                  >
                    {card.title}
                  </p>
                </div>
              )}
            </div>
          ))}
        </div>

        {/* Stage headline block (z 4) */}
        <div
          ref={stageBlockRef}
          className="story-stage-block absolute z-[4] opacity-0 pointer-events-none"
          style={{
            left: "var(--gx, 24px)",
          }}
        >
          <p
            className="font-heading font-semibold text-ink"
            style={{
              fontSize: "var(--pfs, 36px)",
              lineHeight: 1.12,
              letterSpacing: "-0.025em",
            }}
          >
            {storyContent.stage.line1BeforeChip.map((w) => {
              const i = stageWordIdx++;
              return (
                <span key={`s1a-${i}`}>
                  <span
                    ref={(el) => {
                      stageWordRefs.current[i] = el;
                    }}
                    className={`inline-block opacity-0 ${w.muted ? "text-muted" : "text-ink"}`}
                  >
                    {w.text}
                  </span>{" "}
                </span>
              );
            })}
            <span
              ref={stageChipRef}
              className="inline-flex items-center justify-center bg-cream border border-line opacity-0"
              style={{
                width: "1.05em",
                height: "0.92em",
                borderRadius: "0.16em",
                verticalAlign: "-0.12em",
                margin: "0 0.14em",
              }}
            >
              <PixelIconSvg name="check" className="w-[0.66em] h-[0.66em]" />
            </span>{" "}
            {storyContent.stage.line1AfterChip.map((w) => {
              const i = stageWordIdx++;
              return (
                <span key={`s1b-${i}`}>
                  <span
                    ref={(el) => {
                      stageWordRefs.current[i] = el;
                    }}
                    className={`inline-block opacity-0 ${w.muted ? "text-muted" : "text-ink"}`}
                  >
                    {w.text}
                  </span>{" "}
                </span>
              );
            })}
            <br />
            {storyContent.stage.line2.map((w, idx) => {
              const i = stageWordIdx++;
              return (
                <span key={`s2-${i}`}>
                  <span
                    ref={(el) => {
                      stageWordRefs.current[i] = el;
                    }}
                    className={`inline-block opacity-0 ${w.muted ? "text-muted" : "text-ink"}`}
                  >
                    {w.text}
                  </span>
                  {idx < storyContent.stage.line2.length - 1 ? " " : ""}
                </span>
              );
            })}
          </p>

          <p
            ref={stageSubRef}
            className="mt-4 font-body font-normal text-muted opacity-0"
            style={{ fontSize: "max(15px, calc(var(--pfs, 36px) * 0.27))" }}
          >
            {storyContent.stage.subline}
          </p>

          <span
            ref={stageCtaRef}
            className="mt-5 font-body text-sm font-semibold border-[1.5px] border-ink text-ink px-5 inline-flex items-center justify-center rounded-[6px] opacity-0"
            style={{ height: "max(44px, calc(var(--pfs, 36px) * 0.64))" }}
          >
            {storyContent.stage.cta}
          </span>
        </div>

        {/* Zoom panel (z 6) */}
        <div
          ref={panelRef}
          className="absolute inset-0 z-[6] bg-sage opacity-0 pointer-events-none overflow-hidden"
        >
          <div ref={panelContentRef} className="relative w-full h-full">
            {/* Top-left words */}
            <p
              className="story-panel-top absolute font-heading font-semibold text-ink"
              style={{
                fontSize: "var(--sfs, 44px)",
                lineHeight: 1.08,
                letterSpacing: "-0.025em",
              }}
            >
              {storyContent.panel.topWords.map((w, idx) => (
                <span key={`pt-${w.text}`}>
                  <span
                    ref={(el) => {
                      panelWordRefs.current[idx] = el;
                    }}
                    className={`inline-block opacity-0 ${w.muted ? "text-muted" : "text-ink"}`}
                  >
                    {w.text}
                  </span>
                  {idx < storyContent.panel.topWords.length - 1 ? " " : ""}
                </span>
              ))}
            </p>

            {/* Drawn flat browser + phone */}
            <div
              ref={deviceGroupRef}
              className="absolute left-1/2 top-[51%]"
              style={{ width: "var(--devw, 460px)" }}
            >
              {/* Browser frame (~78% of group width) */}
              <div className="w-[78%] bg-cream border-[1.5px] border-ink rounded-[8px] overflow-hidden">
                <div className="px-3 py-2 border-b border-line flex items-center gap-2">
                  <div className="flex items-center gap-1.5">
                    <span className="w-2 h-2 bg-ink block" />
                    <span className="w-2 h-2 bg-ink block" />
                    <span className="w-2 h-2 bg-ink block" />
                  </div>
                  <div className="flex-1 h-4 border border-line rounded-[4px]" />
                </div>

                {hasProjects ? (
                  <div className="aspect-[16/10] overflow-hidden">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={workContent.projects[0].screenshot.src}
                      alt={workContent.projects[0].screenshot.alt}
                      className="w-full h-full object-cover"
                    />
                  </div>
                ) : (
                  <div className="p-4 sm:p-5 space-y-3">
                    <div className="h-3.5 w-3/5 bg-line rounded-[4px]" />
                    <div className="space-y-1.5">
                      <div className="h-2.5 w-full bg-line rounded-[4px]" />
                      <div className="h-2.5 w-4/5 bg-line rounded-[4px]" />
                    </div>
                    <div className="grid grid-cols-3 gap-2 pt-1">
                      <div className="h-10 border border-line rounded-[4px]" />
                      <div className="h-10 border border-line rounded-[4px]" />
                      <div className="h-10 border border-line rounded-[4px]" />
                    </div>
                    <div className="pt-1">
                      <span
                        ref={panelButtonRef}
                        className="inline-flex items-center justify-center bg-cobalt text-white font-body text-xs font-semibold px-3 py-1.5 rounded-[6px]"
                      >
                        {storyContent.panel.cta}
                      </span>
                    </div>
                  </div>
                )}
              </div>

              {/* Phone frame (~28% of group width) overlapping lower right */}
              <div className="w-[28%] bg-cream border-[1.5px] border-ink rounded-[12px] p-2.5 space-y-2 absolute right-0 -bottom-4">
                <div className="h-2 w-2/3 bg-line rounded-[4px]" />
                <div className="h-2 w-full bg-line rounded-[4px]" />
                <div className="h-2 w-4/5 bg-line rounded-[4px]" />
                <div className="h-4 w-full bg-cobalt rounded-[4px]" />
              </div>
            </div>

            {/* Bottom-right words */}
            <p
              className="story-panel-bottom absolute font-heading font-semibold text-ink text-right"
              style={{
                fontSize: "var(--sfs, 44px)",
                lineHeight: 1.08,
                letterSpacing: "-0.025em",
              }}
            >
              {storyContent.panel.bottomWords.map((w, idx) => (
                <span key={`pb-${w.text}`}>
                  <span
                    ref={(el) => {
                      panelWordRefs.current[4 + idx] = el;
                    }}
                    className={`inline-block opacity-0 ${w.muted ? "text-muted" : "text-ink"}`}
                  >
                    {w.text}
                  </span>
                  {idx < storyContent.panel.bottomWords.length - 1 ? " " : ""}
                </span>
              ))}
            </p>
          </div>
        </div>

        {/* Ink blackout layer (z 8) */}
        <div
          ref={blackoutRef}
          className="absolute inset-0 z-[8] bg-ink opacity-0 pointer-events-none"
        />
      </div>
    </section>
  );
}

