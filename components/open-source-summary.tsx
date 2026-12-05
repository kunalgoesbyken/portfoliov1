import { Fragment } from "react";
import type { Advisory } from "@/lib/advisories";
import { mergedCount, withMerges, type GithubData } from "@/lib/github";
import { pluralize } from "@/lib/utils";
import { Odometer } from "@/components/ui/odometer";

const counted = (count: number, singular: string, plural: string) => (
  <Fragment key={singular}>
    <Odometer value={count} /> {pluralize(count, singular, plural)}
  </Fragment>
);

export const proofOfWorkDescription = ({ repositories }: GithubData, advisories: Advisory[]) => {
  if (repositories.length === 0) return undefined;
  return [
    counted(mergedCount(repositories), "PR merged", "PRs merged"),
    counted(withMerges(repositories).length, "repo", "repos"),
    advisories.length > 0 && counted(advisories.length, "security advisory", "security advisories"),
  ].filter(Boolean);
};
