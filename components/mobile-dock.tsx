"use client";

import { useSyncExternalStore } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Briefcase, FolderOpen, GitMerge, House, PenLine, type LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { HOME_SECTIONS, PROOF_OF_WORK_PATH } from "@/lib/site";

type DockItem = {
  label: string;
  href: string;
  icon: LucideIcon;
  section?: string;
  routes: string[];
};

const DOCK_ITEMS: DockItem[] = [
  { label: "Home", href: "/", icon: House, routes: [] },
  { label: "Projects", href: `/#${HOME_SECTIONS.projects}`, icon: FolderOpen, section: HOME_SECTIONS.projects, routes: ["/projects"] },
  { label: "Work", href: `/#${HOME_SECTIONS.experience}`, icon: Briefcase, section: HOME_SECTIONS.experience, routes: [] },
  { label: "Proof", href: `/#${HOME_SECTIONS.proof}`, icon: GitMerge, section: HOME_SECTIONS.proof, routes: [PROOF_OF_WORK_PATH] },
  { label: "Writing", href: `/#${HOME_SECTIONS.writing}`, icon: PenLine, section: HOME_SECTIONS.writing, routes: ["/blog"] },
];

const SECTION_IDS = DOCK_ITEMS.flatMap(({ section }) => (section ? [section] : []));

const ACTIVE_LINE = 0.25;

const subscribeToScroll = (onChange: () => void): (() => void) => {
  window.addEventListener("scroll", onChange, { passive: true });
  window.addEventListener("resize", onChange);
  return () => {
    window.removeEventListener("scroll", onChange);
    window.removeEventListener("resize", onChange);
  };
};

const currentSection = (): string | undefined => {
  let current: string | undefined;
  for (const id of SECTION_IDS) {
    const top = document.getElementById(id)?.getBoundingClientRect().top;
    if (top !== undefined && top <= window.innerHeight * ACTIVE_LINE) current = id;
  }
  return current;
};

const isActive = (item: DockItem, pathname: string | null, section: string | undefined): boolean => {
  if (pathname === "/") return item.section === section;
  return item.routes.some((route) => pathname === route || pathname?.startsWith(`${route}/`));
};

export default function MobileDock() {
  const pathname = usePathname();
  const section = useSyncExternalStore(subscribeToScroll, currentSection, () => undefined);
  const activeIndex = DOCK_ITEMS.findIndex((item) => isActive(item, pathname, section));

  return (
    <nav
      aria-label="Sections"
      className="pointer-events-none fixed inset-x-0 bottom-0 z-40 flex justify-center px-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] md:hidden"
    >
      <ul className="border-line bg-surface/90 pointer-events-auto relative flex items-center rounded-full border p-1.5 shadow-[var(--shadow-input)] backdrop-blur-xl">
        <span
          aria-hidden="true"
          style={{ transform: `translateX(${Math.max(activeIndex, 0) * 100}%)` }}
          className={cn(
            "bg-inverse absolute inset-y-1.5 left-1.5 w-14 rounded-full transition-[transform,opacity] duration-300 ease-[var(--ease-expo-out)] motion-reduce:transition-none",
            activeIndex < 0 && "opacity-0",
          )}
        />
        {DOCK_ITEMS.map((item, index) => {
          const active = index === activeIndex;
          return (
            <li key={item.label} className="relative">
              <Link
                href={item.href}
                aria-current={active ? "location" : undefined}
                className={cn(
                  "font-custom2 flex h-12 w-14 flex-col items-center justify-center gap-0.5 rounded-full text-[11px] leading-none transition-[color,scale] duration-200 outline-none focus-visible:ring-2 focus-visible:ring-line-hover active:scale-95 motion-reduce:transition-none",
                  active ? "text-on-inverse font-semibold" : "text-fg-muted font-medium",
                )}
              >
                <item.icon aria-hidden="true" strokeWidth={active ? 2.25 : 1.75} className="size-5" />
                {item.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
