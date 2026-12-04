import type { Advisory } from "@/lib/advisories";
import { itemCount, type GithubData } from "@/lib/github";
import { countOf } from "@/lib/utils";

export const proofOfWorkDescription = ({ repositories, inReview, fixedIssues }: GithubData, advisories: Advisory[]) => {
  if (repositories.length === 0) return undefined;
  const fixed = itemCount(fixedIssues);
  return [
    `${countOf(itemCount(repositories), "merged pull request", "merged pull requests")} across ${countOf(repositories.length, "repository", "repositories")}`,
    inReview > 0 ? `${inReview} in review` : "",
    fixed > 0 ? countOf(fixed, "reported issue fixed", "reported issues fixed") : "",
    advisories.length > 0 ? countOf(advisories.length, "credited security advisory", "credited security advisories") : "",
  ].filter(Boolean);
};
