"use client";

import { useId, useState, type ReactNode } from "react";
import dynamic from "next/dynamic";
import { ChevronDown, ChevronUp } from "lucide-react";
import { Collapse } from "@/components/ui/collapse";
import { Reveal } from "@/components/ui/reveal";
import type { TechKey } from "@/lib/tech-icons";

const TechIconTooltip = dynamic(
  () => import("@/components/ui/tech-icon-tooltip").then((m) => ({ default: m.TechIconTooltip })),
  { ssr: false },
);

export function ExpandableItem({
  leading,
  header,
  preview,
  children,
  tech,
  scope,
  index,
}: {
  leading: ReactNode;
  header: ReactNode;
  preview?: ReactNode;
  children: ReactNode;
  tech?: TechKey[];
  scope: string;
  index: number;
}) {
  const bodyId = useId();
  const [open, setOpen] = useState(false);
  const [everOpened, setEverOpened] = useState(false);
  const Icon = open ? ChevronUp : ChevronDown;
  const toggle = () => {
    setEverOpened(true);
    setOpen((v) => !v);
  };

  return (
    <Reveal className="relative" index={index}>
      <div className="flex items-stretch gap-4 max-md:relative max-md:min-h-14 max-md:gap-3">
        <div className="flex shrink-0 items-start pt-5 max-md:items-center max-md:pt-0">{leading}</div>
        <h3 className="flex min-w-0 flex-1">
          <button
            type="button"
            onClick={toggle}
            aria-expanded={open}
            aria-controls={bodyId}
            className="group/row flex min-w-0 flex-1 cursor-pointer items-start rounded-sm py-4 text-left outline-none focus-visible:ring-2 focus-visible:ring-line-hover focus-visible:ring-offset-4 focus-visible:ring-offset-surface max-md:items-center max-md:py-3.5"
          >
            {header}
          </button>
        </h3>
      </div>

      {preview && (
        <div className="pb-4 md:pl-16">
          {preview}
          <button
            type="button"
            onClick={toggle}
            aria-expanded={open}
            aria-controls={bodyId}
            className="text-toggle mt-3 gap-1.5 outline-none focus-visible:ring-2 focus-visible:ring-line-hover focus-visible:ring-offset-4 focus-visible:ring-offset-surface max-md:min-h-11"
          >
            {open ? "Show less" : "The long version"}
            <Icon aria-hidden="true" className="size-3.5" />
          </button>
        </div>
      )}

      <Collapse open={open} id={bodyId}>
        <div className="pb-4 md:pl-16">
          {tech && (
            <div className="mb-3 min-h-4">{everOpened && <TechIconTooltip tech={tech} size="sm" scope={scope} />}</div>
          )}
          {children}
        </div>
      </Collapse>
    </Reveal>
  );
}
