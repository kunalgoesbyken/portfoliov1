"use client";

import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type TouchEvent } from "react";
import Image from "next/image";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import type { Screenshot } from "@/lib/case-studies";

interface LightboxProps {
  items: Screenshot[];
  index: number | null;
  onIndexChange: (index: number | null) => void;
  originFor: (index: number) => HTMLElement | null;
}

const ROUND_BUTTON_CLASS =
  "inline-flex size-11 cursor-pointer items-center justify-center rounded-full border border-line bg-surface/80 text-fg-body backdrop-blur transition-colors hover:border-line-hover hover:text-fg md:size-10";

const OPEN_MS = 700;
const CLOSE_MS = 480;
const FADE_MS = 400;
const CLOSE_EASING = "cubic-bezier(0.65, 0, 0.35, 1)";
const FALLBACK_SPRING = "cubic-bezier(0.34, 1.4, 0.64, 1)";
const SWIPE_DISTANCE = 50;

const wrap = (index: number, length: number) => (index + length) % length;

const reducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const springEasing = () =>
  getComputedStyle(document.documentElement).getPropertyValue("--ease-spring").trim() || FALLBACK_SPRING;

const isOnScreen = (rect: DOMRect) =>
  rect.width > 0 && rect.bottom > 0 && rect.right > 0 && rect.top < window.innerHeight && rect.left < window.innerWidth;

const flipFrom = (origin: DOMRect, target: DOMRect) =>
  `translate(${origin.left - target.left}px, ${origin.top - target.top}px) scale(${origin.width / target.width})`;

function useScrollLock(locked: boolean) {
  useEffect(() => {
    if (!locked) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, [locked]);
}

export function Lightbox({ items, index, onIndexChange, originFor }: LightboxProps) {
  const [closing, setClosing] = useState(false);
  const frameRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const hiddenRef = useRef<HTMLElement | null>(null);
  const touchStart = useRef<{ x: number; y: number } | null>(null);
  const opened = index !== null;
  const shot = opened ? items[index] : null;
  const hasMany = items.length > 1;

  useScrollLock(opened);

  const hideOrigin = (next: number) => {
    if (hiddenRef.current) hiddenRef.current.style.visibility = "";
    const origin = originFor(next);
    hiddenRef.current = origin;
    if (!origin) return;
    origin.style.visibility = "hidden";
    const preview = origin.querySelector("img")?.currentSrc;
    if (frameRef.current) frameRef.current.style.backgroundImage = preview ? `url("${preview}")` : "";
  };

  const finish = () => {
    if (hiddenRef.current) {
      hiddenRef.current.style.visibility = "";
      hiddenRef.current.focus({ preventScroll: true });
    }
    hiddenRef.current = null;
    setClosing(false);
    onIndexChange(null);
  };

  const close = () => {
    const frame = frameRef.current;
    if (index === null || closing || !frame) return;
    setClosing(true);
    const origin = originFor(index)?.getBoundingClientRect();
    const quick = reducedMotion() || !origin || !isOnScreen(origin);
    const keyframes = quick
      ? [{ opacity: 1 }, { opacity: 0 }]
      : [{ transform: "none" }, { transform: flipFrom(origin, frame.getBoundingClientRect()) }];
    frame.animate(keyframes, { duration: quick ? FADE_MS / 2 : CLOSE_MS, easing: CLOSE_EASING, fill: "forwards" }).onfinish =
      finish;
  };

  const step = (delta: number) => {
    if (index === null || closing) return;
    const next = wrap(index + delta, items.length);
    hideOrigin(next);
    onIndexChange(next);
  };

  useLayoutEffect(() => {
    if (index === null || hiddenRef.current) return;
    const frame = frameRef.current;
    const originEl = originFor(index);
    if (!frame || !originEl) return;
    const origin = originEl.getBoundingClientRect();
    hideOrigin(index);
    closeRef.current?.focus({ preventScroll: true });
    if (reducedMotion() || !isOnScreen(origin)) return;
    frame.animate([{ transform: flipFrom(origin, frame.getBoundingClientRect()) }, { transform: "none" }], {
      duration: OPEN_MS,
      easing: springEasing(),
    });
  });

  useEffect(() => {
    if (!opened) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") close();
      if (event.key === "ArrowRight") step(1);
      if (event.key === "ArrowLeft") step(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  if (!shot || index === null) return null;

  const ratio = shot.width / shot.height;
  const frameStyle: CSSProperties = {
    aspectRatio: `${shot.width} / ${shot.height}`,
    width: `min(92vw, ${shot.width}px, calc(78dvh * ${ratio}))`,
  };

  const onTouchStart = (event: TouchEvent) => {
    const touch = event.touches[0];
    touchStart.current = event.touches.length === 1 && touch ? { x: touch.clientX, y: touch.clientY } : null;
  };

  const onTouchEnd = (event: TouchEvent) => {
    const start = touchStart.current;
    const touch = event.changedTouches[0];
    touchStart.current = null;
    if (!start || !touch || !hasMany) return;
    const dx = touch.clientX - start.x;
    const dy = touch.clientY - start.y;
    if (Math.abs(dx) > SWIPE_DISTANCE && Math.abs(dx) > Math.abs(dy) * 1.5) step(dx < 0 ? 1 : -1);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={shot.caption}
      onClick={close}
      onTouchStart={onTouchStart}
      onTouchEnd={onTouchEnd}
      className="lightbox fixed inset-0 z-50 flex cursor-zoom-out flex-col items-center justify-center gap-4 p-4 md:p-10"
      data-closing={closing || undefined}
    >
      <button
        ref={closeRef}
        type="button"
        className={`${ROUND_BUTTON_CLASS} lightbox-chrome absolute top-4 right-4`}
        aria-label="Close preview"
      >
        <X size={18} />
      </button>
      <div ref={frameRef} style={frameStyle} className="relative origin-top-left overflow-hidden rounded-lg bg-cover shadow-2xl will-change-transform">
        <Image
          key={shot.src}
          src={shot.src}
          alt={shot.caption}
          fill
          sizes="92vw"
          className="lightbox-image object-contain"
        />
      </div>
      <p className="lightbox-chrome max-w-prose text-center font-custom2 text-sm text-fg-body">
        {shot.caption}
        {hasMany && (
          <span className="ml-2 text-fg-subtle">
            {index + 1} / {items.length}
          </span>
        )}
      </p>
      {hasMany && (
        <div onClick={(event) => event.stopPropagation()} className="lightbox-chrome flex gap-3">
          <button
            type="button"
            onClick={() => step(-1)}
            className={ROUND_BUTTON_CLASS}
            aria-label="Previous screenshot"
          >
            <ChevronLeft size={18} />
          </button>
          <button
            type="button"
            onClick={() => step(1)}
            className={ROUND_BUTTON_CLASS}
            aria-label="Next screenshot"
          >
            <ChevronRight size={18} />
          </button>
        </div>
      )}
    </div>
  );
}
