import { GITHUB_USERNAME } from "@/lib/social-links";
import { REVALIDATE_SECONDS } from "@/lib/config";

export interface Advisory {
    id: string;
    ghsaId: string;
    summary: string;
    severity: string;
    url: string;
    repository: string;
    publishedAt: string;
}

interface AdvisoryResponse {
    ghsa_id: string;
    cve_id: string | null;
    summary: string;
    severity: string;
    state: string;
    html_url: string;
    published_at: string | null;
    credits?: { login: string }[];
}

const REPORTED_ADVISORIES = [{ repository: "SigNoz/signoz-mcp-server", ghsaId: "GHSA-rhr9-6wcm-f9cj" }];

const isCredited = (advisory: AdvisoryResponse) =>
    advisory.state === "published" && Boolean(advisory.published_at) && (advisory.credits ?? []).some((credit) => credit.login === GITHUB_USERNAME);

async function fetchAdvisory({ repository, ghsaId }: (typeof REPORTED_ADVISORIES)[number]): Promise<Advisory | null> {
    const response = await fetch(`https://api.github.com/repos/${repository}/security-advisories/${ghsaId}`, {
        headers: { Accept: "application/vnd.github+json" },
        next: { revalidate: REVALIDATE_SECONDS },
    }).catch(() => null);
    if (!response?.ok) return null;
    const advisory: AdvisoryResponse = await response.json();
    if (!isCredited(advisory)) return null;
    return {
        id: advisory.cve_id ?? advisory.ghsa_id,
        ghsaId: advisory.ghsa_id,
        summary: advisory.summary,
        severity: advisory.severity,
        url: advisory.html_url,
        repository,
        publishedAt: advisory.published_at ?? "",
    };
}

export async function getAdvisories(): Promise<Advisory[]> {
    const advisories = await Promise.all(REPORTED_ADVISORIES.map(fetchAdvisory));
    return advisories.filter((advisory): advisory is Advisory => advisory !== null);
}
