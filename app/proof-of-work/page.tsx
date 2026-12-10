import type { Metadata } from "next";
import PageShell from "@/components/ui/page-shell";
import { Heading, Lede } from "@/components/ui/heading";
import { Section } from "@/components/ui/section";
import { InlineList } from "@/components/ui/inline-list";
import OpenSource from "@/components/open-source";
import { proofOfWorkDescription } from "@/components/open-source-summary";
import { getAdvisories } from "@/lib/advisories";
import { getGithubData } from "@/lib/github";
import { PROOF_OF_WORK_PATH } from "@/lib/site";
import { SOCIAL_LINKS } from "@/lib/social-links";

export const metadata: Metadata = {
  title: "Proof of work",
  description: "Every merged pull request, fixed issue and security advisory, grouped by repository.",
  alternates: { canonical: PROOF_OF_WORK_PATH },
};

export default async function ProofOfWorkPage() {
  const [githubData, advisories] = await Promise.all([getGithubData(), getAdvisories()]);
  const summary = proofOfWorkDescription(githubData, advisories);

  return (
    <PageShell>
      <Heading as="h1" className="mb-3">
        Proof of work
      </Heading>
      {summary ? (
        <Lede className="mb-10">
          <InlineList>{summary}</InlineList>
        </Lede>
      ) : (
        <Lede className="mb-10">
          GitHub data is not available right now. The full history is on{" "}
          <a href={SOCIAL_LINKS.github} className="link-underline" target="_blank" rel="noopener noreferrer">
            GitHub
          </a>
          .
        </Lede>
      )}

      <Section>
        <OpenSource repositories={githubData.repositories} advisories={advisories} />
      </Section>
    </PageShell>
  );
}
