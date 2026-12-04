import type { Activity } from "react-activity-calendar";
import { GITHUB_USERNAME } from "@/lib/social-links";
import { DOC_FILE_EXTENSIONS, GITHUB_MAX_ATTEMPTS, GITHUB_RETRY_DELAY_MS, MIN_REPO_STARS, GITHUB_PR_PAGE_SIZE, REVALIDATE_SECONDS } from "@/lib/config";

export type PRState = "MERGED" | "OPEN" | "CLOSED";

export interface PR {
    id: string;
    title: string;
    url: string;
    repository: {
        nameWithOwner: string;
        name: string;
        url: string;
        stargazerCount: number;
        owner: { avatarUrl: string };
    };
    files: { nodes: { path: string }[] };
    state: PRState;
    createdAt: string;
    mergedAt: string | null;
    closedAt: string | null;
}

export interface PullRequest {
    id: string;
    title: string;
    url: string;
    repository: string;
    state: PRState;
}

export interface Contribution {
    id: string;
    title: string;
    url: string;
}

interface Issue {
    id: string;
    title: string;
    url: string;
    repository: PR["repository"];
    state: "OPEN" | "CLOSED";
    stateReason: "COMPLETED" | "NOT_PLANNED" | "DUPLICATE" | "REOPENED" | null;
    closedAt: string | null;
}

export interface RepositoryContribution {
    nameWithOwner: string;
    name: string;
    url: string;
    avatarUrl: string;
    stars: number;
    merged: Contribution[];
    fixed: Contribution[];
}

export interface GithubData {
    prs: PullRequest[];
    repositories: RepositoryContribution[];
    inReview: number;
    issuesFiled: number;
    contributions: Activity[];
}

interface SearchPage<T> {
    pageInfo: { hasNextPage: boolean; endCursor: string | null };
    nodes: T[];
}

interface ContributionDay {
    date: string;
    contributionCount: number;
    contributionLevel: string;
}

interface CalendarResponse {
    user: {
        contributionsCollection: {
            contributionCalendar: { weeks: { contributionDays: ContributionDay[] }[] };
        };
    };
}

const GRAPHQL_URL = "https://api.github.com/graphql";
const PR_SEARCH = `author:${GITHUB_USERNAME} -user:${GITHUB_USERNAME} type:pr`;
const ISSUE_SEARCH = `author:${GITHUB_USERNAME} -user:${GITHUB_USERNAME} type:issue`;
const CONTRIBUTION_LEVELS = ["NONE", "FIRST_QUARTILE", "SECOND_QUARTILE", "THIRD_QUARTILE", "FOURTH_QUARTILE"];

export const EMPTY_GITHUB_DATA: GithubData = { prs: [], repositories: [], inReview: 0, issuesFiled: 0, contributions: [] };

const SEARCH_PAGE_FRAGMENT = `
  fragment SearchPageFields on SearchResultItemConnection {
    pageInfo { hasNextPage endCursor }
    nodes {
      ... on PullRequest {
        id
        title
        url
        repository { nameWithOwner name url stargazerCount owner { avatarUrl } }
        files(first: 100) { nodes { path } }
        state
        createdAt
        mergedAt
        closedAt
      }
      ... on Issue {
        id
        title
        url
        repository { nameWithOwner name url stargazerCount owner { avatarUrl } }
        state
        stateReason
        closedAt
      }
    }
  }`;

const CALENDAR_QUERY = `query ($login: String!) {
    user(login: $login) {
      contributionsCollection {
        contributionCalendar {
          weeks { contributionDays { date contributionCount contributionLevel } }
        }
      }
    }
  }`;

const SEARCH_PAGE_QUERY = `query ($search: String!, $first: Int!, $after: String) {
    search(query: $search, type: ISSUE, first: $first, after: $after) { ...SearchPageFields }
  }
  ${SEARCH_PAGE_FRAGMENT}`;

const send = (query: string, variables: Record<string, unknown>): Promise<Response | Error> =>
    fetch(GRAPHQL_URL, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${process.env.NEXT_PUBLIC_GITHUB_TOKEN || ""}`,
        },
        body: JSON.stringify({ query, variables }),
        next: { revalidate: REVALIDATE_SECONDS },
    }).catch((error: unknown) => (error instanceof Error ? error : new Error(String(error))));

const isTransient = (response: Response | Error) => response instanceof Error || response.status >= 500;

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

async function graphql<T>(query: string, variables: Record<string, unknown>): Promise<T> {
    let response = await send(query, variables);
    for (let attempt = 1; attempt < GITHUB_MAX_ATTEMPTS && isTransient(response); attempt++) {
        await wait(GITHUB_RETRY_DELAY_MS * attempt);
        response = await send(query, variables);
    }
    if (response instanceof Error) {
        throw new Error("GitHub GraphQL request failed", { cause: response });
    }
    if (!response.ok) {
        throw new Error(`GitHub GraphQL request failed with status ${response.status}`);
    }
    const json = await response.json();
    if (json.errors) {
        throw new Error(`GitHub GraphQL request failed: ${JSON.stringify(json.errors)}`);
    }
    return json.data;
}

async function collectSearch<T>(query: string): Promise<T[]> {
    const results: T[] = [];
    let after: string | null = null;
    do {
        const { search }: { search: SearchPage<T> } = await graphql(SEARCH_PAGE_QUERY, { search: query, first: GITHUB_PR_PAGE_SIZE, after });
        results.push(...search.nodes);
        after = search.pageInfo.hasNextPage ? search.pageInfo.endCursor : null;
    } while (after);
    return results;
}

async function collectActivities(): Promise<Activity[]> {
    const { user } = await graphql<CalendarResponse>(CALENDAR_QUERY, { login: GITHUB_USERNAME });
    return toActivities(user.contributionsCollection.contributionCalendar.weeks);
}

const latestActivity = (pr: PR) => new Date(pr.mergedAt || pr.closedAt || pr.createdAt).getTime();

const latestClosed = (a: Issue, b: Issue) => new Date(b.closedAt ?? 0).getTime() - new Date(a.closedAt ?? 0).getTime();

const toPullRequest = ({ id, title, url, repository, state }: PR): PullRequest => ({ id, title, url, repository: repository.nameWithOwner, state });

const toContribution = ({ id, title, url }: Contribution): Contribution => ({ id, title, url });

const isDocFile = (path: string) => DOC_FILE_EXTENSIONS.some((extension) => path.toLowerCase().endsWith(extension));

const isStarred = ({ repository }: { repository: PR["repository"] }) => repository.stargazerCount >= MIN_REPO_STARS;

const isNotable = (pr: PR) => isStarred(pr) && pr.files.nodes.some((file) => !isDocFile(file.path));

const isFixed = (issue: Issue) => issue.state === "CLOSED" && issue.stateReason === "COMPLETED";

type RepositoryEntry = Contribution & { repository: PR["repository"] };

const contributionTotal = (repository: RepositoryContribution) => repository.merged.length + repository.fixed.length;

const byCountThenStars = (a: RepositoryContribution, b: RepositoryContribution) =>
    contributionTotal(b) - contributionTotal(a) || b.stars - a.stars;

const toRepositories = (merged: RepositoryEntry[], fixed: RepositoryEntry[]): RepositoryContribution[] => {
    const byName = new Map<string, RepositoryContribution>();
    const add = (entry: RepositoryEntry, kind: "merged" | "fixed") => {
        const { nameWithOwner, name, url, stargazerCount, owner } = entry.repository;
        const repository = byName.get(nameWithOwner) ?? { nameWithOwner, name, url, avatarUrl: owner.avatarUrl, stars: stargazerCount, merged: [], fixed: [] };
        repository[kind].push(toContribution(entry));
        byName.set(nameWithOwner, repository);
    };
    merged.forEach((entry) => add(entry, "merged"));
    fixed.forEach((entry) => add(entry, "fixed"));
    return [...byName.values()].sort(byCountThenStars);
};

export const byStars = (repositories: RepositoryContribution[]) => [...repositories].sort((a, b) => b.stars - a.stars);

export const mergedCount = (repositories: RepositoryContribution[]) =>
    repositories.reduce((total, repository) => total + repository.merged.length, 0);

export const fixedCount = (repositories: RepositoryContribution[]) =>
    repositories.reduce((total, repository) => total + repository.fixed.length, 0);

export const withMerges = (repositories: RepositoryContribution[]) => repositories.filter((repository) => repository.merged.length > 0);

const toActivities = (weeks: { contributionDays: ContributionDay[] }[]): Activity[] =>
    weeks.flatMap((week) =>
        week.contributionDays.map((day) => ({
            date: day.date,
            count: day.contributionCount,
            level: Math.max(0, CONTRIBUTION_LEVELS.indexOf(day.contributionLevel)),
        }))
    );

export async function getGithubData(): Promise<GithubData> {
    const [collected, issues, contributions] = await Promise.all([
        collectSearch<PR>(PR_SEARCH),
        collectSearch<Issue>(ISSUE_SEARCH),
        collectActivities(),
    ]);
    const prs = collected.sort((a, b) => latestActivity(b) - latestActivity(a));
    const notable = prs.filter(isNotable);
    return {
        prs: prs.map(toPullRequest),
        repositories: toRepositories(
            notable.filter((pr) => pr.state === "MERGED"),
            issues.filter((issue) => isStarred(issue) && isFixed(issue)).sort(latestClosed),
        ),
        inReview: notable.filter((pr) => pr.state === "OPEN").length,
        issuesFiled: issues.filter(isStarred).length,
        contributions,
    };
}
