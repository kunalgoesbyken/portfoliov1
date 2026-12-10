"use client";

import { Fragment, type CSSProperties } from "react";
import { revealRef } from "@/components/ui/reveal";

export function SplitWords({ children }: { children: string }) {
  const words = children.split(" ");
  return (
    <span ref={revealRef} className="split-words">
      {words.map((word, index) => (
        <Fragment key={index}>
          {index > 0 && " "}
          <span className="word" style={{ "--wi": index } as CSSProperties}>
            {word}
          </span>
        </Fragment>
      ))}
    </span>
  );
}
