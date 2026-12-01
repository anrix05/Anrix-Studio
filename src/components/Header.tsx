"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { siteContent } from "@/content/site";
import { workContent } from "@/content/projects";
import { LOAD_TIMINGS, STORY_PHASES } from "./story/constants";
import { clamp, easeOutCubic, progressRange } from "./story/engine";
import { Logo } from "./Logo";
import { ArrowRightIcon, CloseIcon, MenuIcon } from "./Icons";

type HeaderMode = "light" | "dark" | "solid";

export function Header() {
  const pathname = usePathname();
  const isHome = pathname === "/";

  const [menuOpen, setMenuOpen] = useState(false);
  const [scrollMode, setScrollMode] = useState<HeaderMode>("light");
  const [isReduced, setIsReduced] = useState(false);
  const toggleButtonRef = useRef<HTMLButtonElement>(null);
  const firstMobileLinkRef = useRef<HTMLAnchorElement>(null);

  const logoWrapRef = useRef<HTMLAnchorElement>(null);
  const desktopNavRefs = useRef<(HTMLAnchorElement | null)[]>([]);
  const ctaRef = useRef<HTMLAnchorElement>(null);

  const hasProjects = workContent.projects.length > 0;
  const navItems = siteContent.nav.filter(
    (item) => !("requiresProjects" in item && item.requiresProjects && !hasProjects)
  );

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const onMqChange = () => setIsReduced(mq.matches);
    mq.addEventListener("change", onMqChange);
    queueMicrotask(onMqChange);

    if (!isHome) {
      return () => mq.removeEventListener("change", onMqChange);
    }

    const syncMode = () => {
      if (mq.matches) {
        setScrollMode("solid");
        return;
      }
      const sy = window.scrollY;
      const H = window.innerHeight;
      const W = window.innerWidth;
      const isMobile = W < 820 && W < H * 1.1;
      const n = isMobile
        ? Math.min(1, W / 560)
        : clamp(W / 1440, 0.62, 1.25);
      const navPx = Math.max(56, 86 * n);

      const storyEl = document.getElementById("story");
      const manifestoEl = document.getElementById("manifesto");
      const servicesEl = document.getElementById("services");

      if (servicesEl && sy + navPx >= servicesEl.offsetTop - 2) {
        setScrollMode("solid");
        return;
      }

      const storyTop = storyEl ? storyEl.offsetTop : 0;
      const storyHeight = storyEl ? storyEl.offsetHeight : H * 14;
      const p = clamp((sy - storyTop) / Math.max(storyHeight - H, 1), 0, 1);

      if (
        p > STORY_PHASES.headerDarkThreshold ||
        (manifestoEl && sy + navPx >= manifestoEl.offsetTop)
      ) {
        setScrollMode("dark");
      } else {
        setScrollMode("light");
      }
    };

    queueMicrotask(syncMode);
    window.addEventListener("scroll", syncMode, { passive: true });
    window.addEventListener("resize", syncMode);
    return () => {
      window.removeEventListener("scroll", syncMode);
      window.removeEventListener("resize", syncMode);
      mq.removeEventListener("change", onMqChange);
    };
  }, [isHome]);

  const mode: HeaderMode = !isHome || isReduced ? "solid" : scrollMode;

  // Load-time entrance sequence on home when motion is allowed
  useEffect(() => {
    if (!isHome) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const start = performance.now();
    let raf = 0;

    const step = (now: number) => {
      const t = (now - start) / 1000;

      if (logoWrapRef.current) {
        const lt = easeOutCubic(
          progressRange(t, LOAD_TIMINGS.logoStart, LOAD_TIMINGS.logoEnd)
        );
        logoWrapRef.current.style.opacity = String(lt);
      }

      desktopNavRefs.current.forEach((el, i) => {
        if (!el) return;
        const s = LOAD_TIMINGS.navBaseStart + i * LOAD_TIMINGS.navStep;
        const e = LOAD_TIMINGS.navBaseEnd + i * LOAD_TIMINGS.navStep;
        const nt = easeOutCubic(progressRange(t, s, e));
        el.style.opacity = String(nt);
        el.style.transform = `translate3d(0, ${(1 - nt) * 6}px, 0)`;
      });

      if (ctaRef.current) {
        const ct = easeOutCubic(
          progressRange(t, LOAD_TIMINGS.ctaStart, LOAD_TIMINGS.ctaEnd)
        );
        ctaRef.current.style.clipPath = `inset(0 0 0 ${(1 - ct) * 100}% round 6px)`;
      }

      if (t < 0.7) {
        raf = requestAnimationFrame(step);
      } else {
        if (logoWrapRef.current) logoWrapRef.current.style.opacity = "";
        desktopNavRefs.current.forEach((el) => {
          if (el) {
            el.style.opacity = "";
            el.style.transform = "";
          }
        });
        if (ctaRef.current) ctaRef.current.style.clipPath = "";
      }
    };

    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [isHome]);

  useEffect(() => {
    if (!menuOpen) return;

    firstMobileLinkRef.current?.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMenuOpen(false);
        toggleButtonRef.current?.focus();
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [menuOpen]);

  const headerBgClass =
    mode === "solid" ? "bg-cream border-b border-line" : "bg-transparent";

  const logoTone = mode === "dark" ? "cream" : "cobalt";
  const linkClass =
    mode === "dark"
      ? "text-stone hover:text-cream"
      : "text-muted hover:text-ink";
  const ctaClass =
    mode === "dark"
      ? "bg-cream text-ink hover:bg-cream/90"
      : "bg-ink text-cream hover:bg-ink/90";
  const menuBtnClass =
    mode === "dark"
      ? "text-cream border-cream/30"
      : "text-ink border-line bg-cream";

  return (
    <header
      className={`site-header fixed top-0 left-0 right-0 z-50 ${headerBgClass}`}
    >
      <div
        className="mx-auto flex items-center justify-between gap-6"
        style={{
          height: "max(56px, calc(86px * var(--n, 1)))",
          paddingLeft: "max(calc(40px * var(--n, 1)), var(--gx, 20px))",
          paddingRight: "max(calc(40px * var(--n, 1)), var(--gx, 20px))",
        }}
      >
        <div className="flex-1 flex items-center">
          <Link
            ref={logoWrapRef}
            href="/"
            aria-label="Anrix Studio home"
            className="inline-flex items-center min-h-[44px] py-1 shrink-0"
          >
            <Logo className="h-8 w-auto" tone={logoTone} />
          </Link>
        </div>

        <nav
          aria-label="Primary"
          className="hidden min-[820px]:flex items-center justify-center gap-7"
        >
          {navItems.map((item, idx) => (
            <Link
              key={item.href}
              ref={(el) => {
                desktopNavRefs.current[idx] = el;
              }}
              href={`/${item.href}`}
              className={`font-body font-semibold min-h-[44px] inline-flex items-center whitespace-nowrap ${linkClass}`}
              style={{ fontSize: "max(14px, calc(15px * var(--n, 1)))" }}
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="hidden min-[820px]:flex flex-1 items-center justify-end">
          <Link
            ref={ctaRef}
            href="/#contact"
            className={`font-body font-semibold px-5 min-h-[44px] inline-flex items-center justify-center gap-2 rounded-[6px] whitespace-nowrap ${ctaClass}`}
            style={{ fontSize: "max(14px, calc(15px * var(--n, 1)))" }}
          >
            <span>{siteContent.hero.primaryCta}</span>
            <ArrowRightIcon />
          </Link>
        </div>

        <button
          ref={toggleButtonRef}
          type="button"
          className={`min-[820px]:hidden inline-flex items-center justify-center min-h-[44px] min-w-[44px] border rounded-[6px] ${menuBtnClass}`}
          aria-expanded={menuOpen}
          aria-controls="mobile-navigation"
          aria-label={menuOpen ? "Close menu" : "Open menu"}
          onClick={() => setMenuOpen((prev) => !prev)}
        >
          {menuOpen ? <CloseIcon /> : <MenuIcon />}
        </button>
      </div>

      {menuOpen && (
        <nav
          id="mobile-navigation"
          aria-label="Mobile"
          className="min-[820px]:hidden border-t border-b border-line bg-cream px-5 py-6"
        >
          <ul className="flex flex-col gap-2">
            {navItems.map((item, index) => (
              <li key={item.href}>
                <Link
                  ref={index === 0 ? firstMobileLinkRef : undefined}
                  href={`/${item.href}`}
                  onClick={() => setMenuOpen(false)}
                  className="font-body text-lg font-semibold text-ink hover:text-cobalt min-h-[44px] flex items-center"
                >
                  {item.label}
                </Link>
              </li>
            ))}
            <li className="pt-3">
              <Link
                href="/#contact"
                onClick={() => setMenuOpen(false)}
                className="font-body text-base font-semibold bg-ink text-cream hover:bg-ink/90 px-5 min-h-[44px] w-full inline-flex items-center justify-center gap-2 rounded-[6px]"
              >
                <span>{siteContent.hero.primaryCta}</span>
                <ArrowRightIcon />
              </Link>
            </li>
          </ul>
        </nav>
      )}
    </header>
  );
}
