"use client";

import { useId, useState } from "react";
import Image from "next/image";
import { ChevronDown, Star } from "lucide-react";
import { Collapse } from "@/components/ui/collapse";
import { ShowMore } from "@/components/ui/show-more";
import type { RepositoryContribution } from "@/lib/github";
import { cn, formatCompact } from "@/lib/utils";

const VISIBLE_REPOSITORIES = 5;

const ROW_CLASS = "group flex w-full items-start gap-3 py-3 text-left md:py-2.5";

interface RowProps {
  repository: RepositoryContribution;
  verb: string;
}

function RepositorySummary({ repository, verb }: RowProps) {
  const [latest] = repository.items;
  return (
    <>
      <Image src={repository.avatarUrl} alt="" width={20} height={20} className="mt-0.5 size-5 shrink-0 rounded-sm" />
      <span className="grid min-w-0 flex-1 grid-cols-[minmax(0,1fr)_auto] items-baseline gap-x-3 gap-y-0.5 md:grid-cols-[11.5rem_minmax(0,1fr)_auto]">
        <span className="title-link truncate text-sm font-medium text-fg">
          <span className="md:hidden">{repository.name}</span>
          <span className="max-md:hidden">{repository.nameWithOwner}</span>
        </span>
        <span className="order-last col-span-2 truncate font-custom2 text-xs text-fg-muted md:order-none md:col-span-1">{latest.title}</span>
        <span className="flex items-center gap-1.5 font-custom2 text-xs text-fg-subtle tabular-nums">
          <Star aria-hidden="true" className="size-3" />
          <span className="sr-only">stars</span>
          <span className="min-w-[4.5ch] text-right">{formatCompact(repository.stars)}</span>
          <span aria-hidden="true" className="text-fg-faint">
            ·
          </span>
          <span className="text-fg-body">
            <span className="inline-block min-w-[2ch] text-right">{repository.items.length}</span> {verb}
          </span>
        </span>
      </span>
    </>
  );
}

function SingleRow({ repository, verb }: RowProps) {
  return (
    <a href={repository.items[0].url} target="_blank" rel="noopener noreferrer" className={cn(ROW_CLASS, "pr-7")}>
      <RepositorySummary repository={repository} verb={verb} />
    </a>
  );
}

function MultiRow({ repository, verb, itemLabel }: RowProps & { itemLabel: string }) {
  const [open, setOpen] = useState(false);
  const panelId = useId();
  const [, ...earlier] = repository.items;
  return (
    <>
      <button type="button" aria-expanded={open} aria-controls={panelId} onClick={() => setOpen((value) => !value)} className={cn(ROW_CLASS, "cursor-pointer")}>
        <RepositorySummary repository={repository} verb={verb} />
        <ChevronDown
          size={16}
          aria-hidden="true"
          className={cn("mt-0.5 shrink-0 text-fg-faint transition-transform motion-reduce:transition-none", open && "rotate-180")}
        />
      </button>
      <Collapse open={open} id={panelId} label={`Earlier ${itemLabel} in ${repository.nameWithOwner}`} className="duration-200">
        <ul className="mb-3 ml-8 space-y-2 border-l border-dashed border-line pl-4">
          {earlier.map((item) => (
            <li key={item.id}>
              <a href={item.url} target="_blank" rel="noopener noreferrer" className="group block font-custom2 text-xs text-fg-body hover:text-fg max-md:py-1">
                <span className="title-link">{item.title}</span>
              </a>
            </li>
          ))}
        </ul>
      </Collapse>
    </>
  );
}

export default function OpenSource({
  repositories,
  verb,
  itemLabel,
}: {
  repositories: RepositoryContribution[];
  verb: string;
  itemLabel: string;
}) {
  const [expanded, setExpanded] = useState(false);

  if (repositories.length === 0) return null;

  const visible = expanded ? repositories : repositories.slice(0, VISIBLE_REPOSITORIES);

  return (
    <>
      <ul className="divide-y divide-dashed divide-line [&>:first-child>*:first-child]:pt-0">
        {visible.map((repository) => (
          <li key={repository.nameWithOwner}>
            {repository.items.length > 1 ? (
              <MultiRow repository={repository} verb={verb} itemLabel={itemLabel} />
            ) : (
              <SingleRow repository={repository} verb={verb} />
            )}
          </li>
        ))}
      </ul>
      <ShowMore
        expanded={expanded}
        hiddenCount={repositories.length - VISIBLE_REPOSITORIES}
        noun="repo"
        onToggle={() => setExpanded((value) => !value)}
        className="mt-4"
      />
    </>
  );
}
