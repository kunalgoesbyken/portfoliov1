"use client";

import { useId, useState, type ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ChevronDown, CircleCheck, GitMerge, ShieldAlert, Star } from "lucide-react";
import { Collapse } from "@/components/ui/collapse";
import { Reveal } from "@/components/ui/reveal";
import type { Advisory } from "@/lib/advisories";
import type { Contribution, RepositoryContribution } from "@/lib/github";
import { useLocationHash } from "@/lib/hooks";
import { PROOF_OF_WORK_PATH } from "@/lib/site";
import { cn, formatCompact } from "@/lib/utils";

const VISIBLE_ROWS = 5;

const ROW_CLASS = "group flex w-full items-start gap-3 py-3 text-left md:py-2.5";

const GRID_CLASS =
  "grid min-w-0 flex-1 grid-cols-[minmax(0,1fr)_auto] items-baseline gap-x-3 gap-y-0.5 md:grid-cols-[11.5rem_minmax(0,1fr)_auto]";

const SUBTITLE_CLASS = "order-last col-span-2 truncate font-custom2 text-xs text-fg-muted md:order-none md:col-span-1";

type Entry = Contribution & { kind: "merged" | "fixed" };

const repositoryAnchor = ({ nameWithOwner }: RepositoryContribution): string => nameWithOwner.replace("/", "-").toLowerCase();

const entriesOf = ({ merged, fixed }: RepositoryContribution): Entry[] => [
  ...merged.map((item) => ({ ...item, kind: "merged" as const })),
  ...fixed.map((item) => ({ ...item, kind: "fixed" as const })),
];

const ENTRY_ICONS = { merged: GitMerge, fixed: CircleCheck };

const ENTRY_LABELS = { merged: "Merged pull request", fixed: "Reported issue, fixed" };

function Count({ value, label }: { value: number; label: string }) {
  return (
    <span className={cn("text-fg-body", value === 0 && "invisible")}>
      <span className="inline-block min-w-[2ch] text-right">{value}</span> {label}
    </span>
  );
}

function Separator() {
  return (
    <span aria-hidden="true" className="text-fg-faint">
      ·
    </span>
  );
}

function Row({ leading, title, subtitle, meta }: { leading: ReactNode; title: ReactNode; subtitle: ReactNode; meta: ReactNode }) {
  return (
    <>
      {leading}
      <span className={GRID_CLASS}>
        <span className="title-link truncate text-sm font-medium text-fg">{title}</span>
        <span className={SUBTITLE_CLASS}>{subtitle}</span>
        <span className="flex items-center gap-1.5 font-custom2 text-xs text-fg-subtle tabular-nums">{meta}</span>
      </span>
    </>
  );
}

function RepositorySummary({ repository, latest }: { repository: RepositoryContribution; latest: Entry }) {
  return (
    <Row
      leading={<Image src={repository.avatarUrl} alt="" width={20} height={20} className="mt-0.5 size-5 shrink-0 rounded-sm" />}
      title={
        <>
          <span className="md:hidden">{repository.name}</span>
          <span className="max-md:hidden">{repository.nameWithOwner}</span>
        </>
      }
      subtitle={latest.title}
      meta={
        <>
          <Star aria-hidden="true" className="size-3" />
          <span className="sr-only">stars</span>
          <span className="min-w-[4.5ch] text-right">{formatCompact(repository.stars)}</span>
          <Separator />
          <Count value={repository.merged.length} label="merged" />
          <Separator />
          <Count value={repository.fixed.length} label="fixed" />
        </>
      }
    />
  );
}

function EntryLink({ entry }: { entry: Entry }) {
  const Icon = ENTRY_ICONS[entry.kind];
  return (
    <a href={entry.url} target="_blank" rel="noopener noreferrer" className="group flex items-start gap-2 font-custom2 text-xs text-fg-body hover:text-fg max-md:py-1">
      <Icon aria-label={ENTRY_LABELS[entry.kind]} className="mt-px size-3.5 shrink-0 text-fg-subtle" />
      <span className="title-link">{entry.title}</span>
    </a>
  );
}

function RepositoryRow({ repository, compact }: { repository: RepositoryContribution; compact: boolean }) {
  const [toggled, setToggled] = useState<boolean>();
  const panelId = useId();
  const hash = useLocationHash();
  const anchor = repositoryAnchor(repository);
  const open = toggled ?? hash === `#${anchor}`;
  const [latest, ...earlier] = entriesOf(repository);

  if (!latest) return null;

  if (compact) {
    return (
      <Link href={`${PROOF_OF_WORK_PATH}#${anchor}`} className={cn(ROW_CLASS, "pr-7")}>
        <RepositorySummary repository={repository} latest={latest} />
      </Link>
    );
  }

  if (earlier.length === 0) {
    return (
      <a href={latest.url} target="_blank" rel="noopener noreferrer" className={cn(ROW_CLASS, "pr-7")}>
        <RepositorySummary repository={repository} latest={latest} />
      </a>
    );
  }

  return (
    <>
      <button type="button" aria-expanded={open} aria-controls={panelId} onClick={() => setToggled(!open)} className={cn(ROW_CLASS, "cursor-pointer")}>
        <RepositorySummary repository={repository} latest={latest} />
        <ChevronDown
          size={16}
          aria-hidden="true"
          className={cn("mt-0.5 shrink-0 text-fg-faint transition-transform motion-reduce:transition-none", open && "rotate-180")}
        />
      </button>
      <Collapse open={open} id={panelId} label={`More contributions to ${repository.nameWithOwner}`} className="duration-200">
        <ul className="mb-3 ml-8 space-y-2 border-l border-dashed border-line pl-4">
          {earlier.map((entry) => (
            <li key={entry.id}>
              <EntryLink entry={entry} />
            </li>
          ))}
        </ul>
      </Collapse>
    </>
  );
}

function AdvisoryRow({ advisory }: { advisory: Advisory }) {
  return (
    <a href={advisory.url} target="_blank" rel="noopener noreferrer" className={cn(ROW_CLASS, "pr-7")}>
      <Row
        leading={<ShieldAlert aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-fg-subtle" />}
        title={advisory.id}
        subtitle={`${advisory.repository}: ${advisory.summary}`}
        meta={<span className="text-fg-body">{advisory.severity} severity advisory</span>}
      />
    </a>
  );
}

export default function OpenSource({
  repositories,
  advisories,
  compact = false,
}: {
  repositories: RepositoryContribution[];
  advisories: Advisory[];
  compact?: boolean;
}) {
  const rows = [
    ...advisories.map((advisory) => ({ key: advisory.ghsaId, node: <AdvisoryRow advisory={advisory} /> })),
    ...repositories.map((repository) => ({
      key: repositoryAnchor(repository),
      node: <RepositoryRow repository={repository} compact={compact} />,
    })),
  ];

  if (rows.length === 0) return null;

  const visible = compact ? rows.slice(0, VISIBLE_ROWS) : rows;
  const hiddenCount = rows.length - visible.length;

  return (
    <>
      <ul className="divide-y divide-dashed divide-line [&>:first-child>*:first-child]:pt-0">
        {visible.map((row, index) => (
          <Reveal as="li" key={row.key} id={row.key} index={index} className="scroll-mt-24">
            {row.node}
          </Reveal>
        ))}
      </ul>
      {hiddenCount > 0 && (
        <div className="mt-4 flex justify-center">
          <Link href={PROOF_OF_WORK_PATH} className="text-toggle gap-1.5 max-md:min-h-12 max-md:w-full max-md:border max-md:text-sm">
            See all {rows.length} and every pull request
            <ArrowRight aria-hidden="true" className="size-3.5" />
          </Link>
        </div>
      )}
    </>
  );
}
