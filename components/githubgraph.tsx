"use client";

import { cloneElement } from "react";
import dynamic from "next/dynamic";
import type { Activity, BlockElement } from "react-activity-calendar";
import MountOnVisible from "@/components/ui/mount-on-visible";
import { Odometer } from "@/components/ui/odometer";
import OpenSource from "@/components/open-source";
import type { Advisory } from "@/lib/advisories";
import type { GithubData } from "@/lib/github";

const ActivityCalendar = dynamic(() => import("react-activity-calendar").then((mod) => ({ default: mod.ActivityCalendar })), { ssr: false });
const Tooltip = dynamic(() => import("react-tooltip").then((mod) => ({ default: mod.Tooltip })), { ssr: false });

interface GithubGraphProps {
  data: GithubData;
  advisories: Advisory[];
  compact?: boolean;
}

const CONTRIBUTION_COLORS = ["var(--contrib-0)", "var(--contrib-1)", "var(--contrib-2)", "var(--contrib-3)", "var(--contrib-4)"];
const CALENDAR_THEME = { light: CONTRIBUTION_COLORS, dark: CONTRIBUTION_COLORS };
const CALENDAR_HEIGHT = 140;
const COUNT_FORMAT = new Intl.NumberFormat("en-US");
const COUNT_LABEL = "contributions in the last year";

const withTooltip = (block: BlockElement, activity: Activity) =>
  cloneElement(block, {
    "data-tooltip-id": "github-tooltip",
    "data-tooltip-content": `${activity.count} contributions on ${activity.date}`,
  });

const ContributionCalendar = ({ contributions }: { contributions: Activity[] }) => {
  const total = contributions.reduce((sum, activity) => sum + activity.count, 0);
  return (
    <MountOnVisible minHeight={CALENDAR_HEIGHT}>
      <div className="contribution-calendar relative flex w-full justify-center text-fg" style={{ minHeight: CALENDAR_HEIGHT }}>
        <ActivityCalendar
          data={contributions}
          theme={CALENDAR_THEME}
          colorScheme="light"
          showTotalCount={false}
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
        <p className="absolute bottom-0 left-0 text-xs leading-normal whitespace-nowrap">
          <Odometer value={COUNT_FORMAT.format(total)} /> {COUNT_LABEL}
        </p>
      </div>
    </MountOnVisible>
  );
};

const GithubGraph = ({ data, advisories, compact = false }: GithubGraphProps) => (
  <>
    <OpenSource repositories={data.repositories} advisories={advisories} compact={compact} />
    {data.contributions.length > 0 && (
      <div className="mt-8">
        <ContributionCalendar contributions={data.contributions} />
      </div>
    )}
  </>
);

export default GithubGraph;
