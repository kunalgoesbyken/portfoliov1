"use client";

import { cloneElement, type ReactNode } from "react";
import dynamic from "next/dynamic";
import type { Activity, BlockElement } from "react-activity-calendar";
import MountOnVisible from "@/components/ui/mount-on-visible";
import OpenSource from "@/components/open-source";
import SecurityAdvisories from "@/components/security-advisories";
import type { Advisory } from "@/lib/advisories";
import type { GithubData } from "@/lib/github";

const ActivityCalendar = dynamic(() => import("react-activity-calendar").then((mod) => ({ default: mod.ActivityCalendar })), { ssr: false });
const Tooltip = dynamic(() => import("react-tooltip").then((mod) => ({ default: mod.Tooltip })), { ssr: false });

interface GithubGraphProps {
  data: GithubData;
  advisories: Advisory[];
}

const CONTRIBUTION_COLORS = ["var(--contrib-0)", "var(--contrib-1)", "var(--contrib-2)", "var(--contrib-3)", "var(--contrib-4)"];
const CALENDAR_THEME = { light: CONTRIBUTION_COLORS, dark: CONTRIBUTION_COLORS };
const CALENDAR_HEIGHT = 140;
const COUNT_FORMAT = new Intl.NumberFormat("en-US");

const withTooltip = (block: BlockElement, activity: Activity) =>
  cloneElement(block, {
    "data-tooltip-id": "github-tooltip",
    "data-tooltip-content": `${activity.count} contributions on ${activity.date}`,
  });

const totalLabel = (contributions: Activity[]) => {
  const total = contributions.reduce((sum, activity) => sum + activity.count, 0);
  return { totalCount: `${COUNT_FORMAT.format(total)} contributions in the last year` };
};

const ContributionCalendar = ({ contributions }: { contributions: Activity[] }) => (
  <MountOnVisible minHeight={CALENDAR_HEIGHT}>
    <div className="contribution-calendar flex w-full justify-center text-fg" style={{ minHeight: CALENDAR_HEIGHT }}>
      <ActivityCalendar
        data={contributions}
        theme={CALENDAR_THEME}
        colorScheme="light"
        labels={totalLabel(contributions)}
        blockSize={10}
        blockMargin={3}
        fontSize={12}
        renderBlock={withTooltip}
      />
      <Tooltip
        id="github-tooltip"
        noArrow
        opacity={1}
        className="!rounded-lg border border-line !bg-surface-raised !px-3 !py-2 !text-xs !text-fg shadow-md"
      />
    </div>
  </MountOnVisible>
);

const Block = ({ title, show, children }: { title: string; show: boolean; children: ReactNode }) =>
  show && (
    <div className="mt-10 first:mt-0">
      <h3 className="mb-4 font-custom2 text-xs tracking-wide text-fg-subtle uppercase">{title}</h3>
      {children}
    </div>
  );

const GithubGraph = ({ data, advisories }: GithubGraphProps) => (
  <>
    <Block title="Merged pull requests" show={data.repositories.length > 0}>
      <OpenSource repositories={data.repositories} verb="merged" itemLabel="merged pull requests" />
    </Block>
    <Block title="Issues I reported that got fixed" show={data.fixedIssues.length > 0}>
      <OpenSource repositories={data.fixedIssues} verb="fixed" itemLabel="fixed issues" />
    </Block>
    <Block title="Security advisories" show={advisories.length > 0}>
      <SecurityAdvisories advisories={advisories} />
    </Block>
    {data.contributions.length > 0 && (
      <div className="mt-10">
        <ContributionCalendar contributions={data.contributions} />
      </div>
    )}
  </>
);

export default GithubGraph;
