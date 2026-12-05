"use client";

import { createElement, type ComponentProps, type CSSProperties } from "react";
import { cn } from "@/lib/utils";

let observer: IntersectionObserver | undefined;

const sharedObserver = () =>
  (observer ??= new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        const element = entry.target as HTMLElement;
        if (entry.isIntersecting) {
          element.dataset.reveal = "in";
          observer?.unobserve(element);
        } else if (!element.dataset.reveal) {
          element.dataset.reveal = "armed";
        }
      }
    },
    { rootMargin: "0px 0px -7% 0px" },
  ));

export function revealRef(element: HTMLElement | null) {
  if (!element || typeof IntersectionObserver === "undefined") return;
  const io = sharedObserver();
  io.observe(element);
  return () => io.unobserve(element);
}

export function Reveal({
  as = "div",
  index = 0,
  className,
  style,
  ...props
}: ComponentProps<"div"> & { as?: "div" | "li"; index?: number }) {
  return createElement(as, {
    ref: revealRef,
    className: cn("reveal", className),
    style: { "--i": index, ...style } as CSSProperties,
    ...props,
  });
}
