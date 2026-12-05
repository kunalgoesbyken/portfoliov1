"use client";

import type { CSSProperties } from "react";
import { revealRef } from "@/components/ui/reveal";

const isDigit = (char: string) => char >= "0" && char <= "9";

export function Odometer({ value }: { value: number | string }) {
  const text = String(value);
  return (
    <span ref={revealRef} className="odometer">
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">
        {[...text].map((char, index) =>
          isDigit(char) ? (
            <span
              key={index}
              className="odo-digit"
              style={{ "--d": char, "--n": index } as CSSProperties}
            >
              <span className="odo-strip" />
            </span>
          ) : (
            <span key={index}>{char}</span>
          ),
        )}
      </span>
    </span>
  );
}
