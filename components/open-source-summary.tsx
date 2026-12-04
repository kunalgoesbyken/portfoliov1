import type { Advisory } from "@/lib/advisories";
import { mergedCount, withMerges, type GithubData } from "@/lib/github";
import { countOf } from "@/lib/utils";

export const proofOfWorkDescription = ({ repositories }: GithubData, advisories: Advisory[]) => {
  if (repositories.length === 0) return undefined;
  return [
    countOf(mergedCount(repositories), "PR merged", "PRs merged"),
    countOf(withMerges(repositories).length, "repo", "repos"),
    advisories.length > 0 ? countOf(advisories.length, "security advisory", "security advisories") : "",
  ].filter(Boolean);
};
