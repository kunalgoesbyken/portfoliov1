"use client";

import { useState, type MouseEvent, type ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import {
  DEPLOYED_PROJECTS,
  OPEN_SOURCE_PROJECTS,
  projectPath,
  type Project,
} from "@/lib/projects-data";
import { Reveal } from "@/components/ui/reveal";
import { TechIconTooltip } from "@/components/ui/tech-icon-tooltip";
import { Section } from "@/components/ui/section";
import { ShowMore } from "@/components/ui/show-more";
import { projectLinks, type ProjectLink } from "@/components/project-links";
import { cn } from "@/lib/utils";
import { LCP_IMAGE_PROPS } from "@/lib/image";

const PREVIEW_COUNT = 2;


const MOBILE_GRID = "grid grid-cols-2 gap-2.5 md:grid-cols-1 md:gap-3";

const FEATURED_GRID =
  "md:-mx-4 md:grid-cols-2 md:gap-0 md:[&>*]:border-dashed md:[&>*]:border-line md:[&>*]:p-4 md:[&>:nth-child(odd):not(:last-child)]:border-r md:[&>:nth-child(n+3)]:border-t";

const STRIPES =
  "bg-[repeating-linear-gradient(315deg,var(--pattern-fg)_0,var(--pattern-fg)_1px,transparent_0,transparent_50%)] bg-[length:10px_10px]";

function CardShell({ href, index, className, children }: { href: string; index: number; className?: string; children: ReactNode }) {
  const router = useRouter();
  const handleClick = (e: MouseEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest("a, button")) return;
    if (window.getSelection()?.toString()) return;
    router.push(href);
  };

  return (
    <Reveal
      index={index}
      onClick={handleClick}
      className={cn("group max-md:frame-dashed flex h-full min-w-0 cursor-pointer flex-col max-md:overflow-hidden", className)}
    >
      {children}
    </Reveal>
  );
}

function ProjectPreview({
  project,
  featured,
  priority,
}: {
  project: Project;
  featured: boolean;
  priority: boolean;
}) {
  return (
    <div
      className={cn(
        "md:border-line md:bg-surface-raised md:group-hover:border-line-strong shrink-0 transition-colors duration-300 motion-reduce:transition-none md:rounded-xl md:border md:p-1",
        featured ? "md:mb-4" : "md:w-56",
      )}
    >
      <div
        className={cn(
          "bg-surface-alt max-md:border-line relative isolate overflow-hidden select-none max-md:aspect-[16/10] max-md:border-b md:rounded-lg md:shadow-[inset_0_0_0_1px_var(--line)]",
          featured ? "md:h-52" : "md:h-36",
        )}
      >
        <Image
          src={project.thumb ?? project.src}
          alt=""
          aria-hidden="true"
          fill
          className="-z-10 scale-150 object-cover opacity-25 blur-xl saturate-150 transition-opacity duration-500 group-hover:opacity-90 motion-reduce:transition-none dark:opacity-30 dark:group-hover:opacity-80"
        />

        <div
          aria-hidden="true"
          className={cn(
            "absolute inset-0 -z-10 [mask-image:radial-gradient(ellipse_at_top,black,transparent_80%)] opacity-70 transition-opacity duration-500 group-hover:opacity-0 motion-reduce:transition-none",
            STRIPES,
          )}
        />

        <span
          className={cn(
            "font-custom2 text-fg-muted absolute top-2 left-2.5 z-10 text-xs font-medium whitespace-nowrap max-md:hidden",
            "transition-[left,translate,color] duration-300 motion-reduce:transition-none",
            "group-hover:left-1/2 group-hover:-translate-x-1/2 group-hover:text-white group-hover:[text-shadow:0_1px_2px_rgb(0_0_0/0.6)]",
          )}
        >
          {project.category}
        </span>

        <div
          className={cn(
            "border-neutral-700 bg-neutral-800 dark:border-line-strong dark:bg-surface-raised/70 absolute bottom-0 left-1/2 w-[86%] -translate-x-1/2 rounded-t-[10px] border border-b-0 p-1 pb-0 backdrop-blur-sm md:w-[82%]",
            "shadow-[0_-12px_32px_-12px_rgb(0_0_0/0.35)] dark:shadow-[0_-12px_32px_-8px_rgb(0_0_0/0.7)]",
            "h-[80%] transition-[height] duration-500 ease-[var(--ease-expo-out)] motion-reduce:transition-none md:h-[76%] md:group-hover:h-[70%]",
          )}
        >
          <div className="relative size-full overflow-hidden rounded-t-md shadow-[0_0_0_1px_var(--line)]">
            <Image
              src={project.thumb ?? project.src}
              alt={project.title}
              fill
              {...(priority ? LCP_IMAGE_PROPS : {})}
              className="object-cover object-top dark:brightness-90"
            />
          </div>
        </div>
      </div>
    </div>
  );
}

function LinkIcons({ name, links }: { name: string; links: ProjectLink[] }) {
  return (
    <div className="flex shrink-0 gap-3 max-md:hidden">
      {links.map((link) => (
        <a
          key={link.href}
          href={link.href}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`${link.label} for ${name}`}
          className="icon-btn-ghost"
        >
          {link.icon}
        </a>
      ))}
    </div>
  );
}

function CardBody({ project }: { project: Project }) {
  const links = projectLinks(project);
  const href = projectPath(project.slug);
  return (
    <div className="flex min-w-0 flex-grow flex-col max-md:p-2.5 md:px-1">
      <div className="mb-1 flex items-center justify-between gap-3 md:mb-1.5">
        <h3 className="font-custom text-fg flex min-w-0 text-base md:text-xl">
          <Link
            href={href}
            className="title-link truncate outline-none"
          >
            {project.title}
          </Link>
        </h3>
        <LinkIcons name={project.title} links={links} />
      </div>
      <p className="font-custom2 text-fg-muted mb-2.5 max-w-prose text-xs leading-relaxed md:mb-4 md:text-sm">
        <span className="md:hidden">{project.blurb}</span>
        <span className="max-md:hidden">{project.description}</span>
      </p>
      <div className="mt-auto flex items-center justify-between gap-3">
        <div className="max-md:hidden">
          <TechIconTooltip tech={project.tech} scope={project.title} />
        </div>
        <Link
          href={href}
          tabIndex={-1}
          className="font-custom2 text-fg-subtle group-hover:text-fg inline-flex shrink-0 items-center gap-1 text-xs whitespace-nowrap md:text-sm transition-colors duration-300"
        >
          View project
          <ArrowUpRight
            aria-hidden="true"
            className="size-3.5 group-hover:hidden"
          />
          <ArrowRight
            aria-hidden="true"
            className="hidden size-3.5 group-hover:block"
          />
        </Link>
      </div>
    </div>
  );
}

function ProjectCard({
  project,
  layout,
  index,
  priority = false,
  className,
}: {
  project: Project;
  layout: "featured" | "row";
  index: number;
  priority?: boolean;
  className?: string;
}) {
  const featured = layout === "featured";
  const media = (
    <ProjectPreview project={project} featured={featured} priority={priority} />
  );

  return (
    <CardShell href={projectPath(project.slug)} index={index} className={className}>
      {featured ? (
        <>
          {media}
          <CardBody project={project} />
        </>
      ) : (
        <div className="flex h-full min-w-0 flex-1 flex-col-reverse md:flex-row md:items-start md:gap-8">
          <CardBody project={project} />
          {media}
        </div>
      )}
    </CardShell>
  );
}

export default function Projects({ full = false }: { full?: boolean }) {
  const [showAll, setShowAll] = useState(false);
  const expanded = showAll || full;
  const deployed = expanded
    ? DEPLOYED_PROJECTS
    : DEPLOYED_PROJECTS.slice(0, PREVIEW_COUNT);
  const hiddenCount =
    DEPLOYED_PROJECTS.length + OPEN_SOURCE_PROJECTS.length - PREVIEW_COUNT;

  return (
    <div>
      <div className={cn(MOBILE_GRID, FEATURED_GRID, "pb-6 md:pb-8")}>
        {deployed.map((project, idx) => {
          const spansRow = idx === deployed.length - 1 && deployed.length % 2 === 1;
          return (
            <ProjectCard
              key={project.slug}
              project={project}
              layout={spansRow ? "row" : "featured"}
              index={idx}
              priority={idx === 0}
              className={spansRow ? "md:col-span-2" : undefined}
            />
          );
        })}
      </div>

      {expanded && (
        <Section title="More projects" as="h3" size="md">
          <div
            className={cn(
              MOBILE_GRID,
              "md:divide-line mb-4 md:flex md:flex-col md:gap-0 md:divide-y md:divide-dashed md:[&>*]:py-5 md:[&>:first-child]:pt-0",
            )}
          >
            {OPEN_SOURCE_PROJECTS.map((project, idx) => (
              <ProjectCard
                key={project.slug}
                project={project}
                layout="row"
                index={idx}
                className={idx === OPEN_SOURCE_PROJECTS.length - 1 && OPEN_SOURCE_PROJECTS.length % 2 === 1 ? "max-md:col-span-2" : undefined}
              />
            ))}
          </div>
        </Section>
      )}

      {!full && (
        <ShowMore
          expanded={showAll}
          hiddenCount={hiddenCount}
          noun="project"
          onToggle={() => setShowAll((value) => !value)}
          className={showAll ? "pt-2 pb-6" : undefined}
        />
      )}
    </div>
  );
}
