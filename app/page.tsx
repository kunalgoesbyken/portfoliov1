import Image from "next/image";
import Link from "next/link";
import { ArrowRight, CalendarDays, FileText } from "lucide-react";
import PageShell from "@/components/ui/page-shell";
import { Heading } from "@/components/ui/heading";
import { Section } from "@/components/ui/section";
import { InlineList } from "@/components/ui/inline-list";
import Socials from "@/components/socials";
import Projects from "@/components/projects";
import Timeline from "@/components/timeline";
import GithubGraph from "@/components/githubgraph";
import { proofOfWorkDescription } from "@/components/open-source-summary";
import SiteSchema from "@/components/site-schema";
import { BlogList } from "@/components/blog-list";
import { getAdvisories } from "@/lib/advisories";
import { getGithubData } from "@/lib/github";
import { getAllBlogs } from "@/util/mdx_clean";
import { HOME_SECTIONS, SITE_AVATAR, SITE_LOCATION, SITE_NAME, SITE_ROLE } from "@/lib/site";
import { SOCIAL_LINKS } from "@/lib/social-links";

const LATEST_POSTS = 2;

export default async function Home() {
  const [githubData, advisories, posts] = await Promise.all([getGithubData(), getAdvisories(), getAllBlogs()]);
  const proofItems = proofOfWorkDescription(githubData, advisories);

  return (
    <PageShell>
      <SiteSchema page />
      <header className="mb-10">
        <div className="flex items-start gap-4 md:gap-5">
          <Image
            src={SITE_AVATAR}
            width={160}
            height={160}
            priority
            alt={SITE_NAME}
            className="ring-line size-16 shrink-0 rounded-2xl object-cover ring-1 md:size-20"
          />
          <div className="min-w-0">
            <Heading as="h1">{SITE_NAME}</Heading>
            <p className="font-custom2 text-fg-muted mt-1.5 text-sm">
              <InlineList>
                {SITE_ROLE}
                {SITE_LOCATION}
                <span className="inline-flex items-center gap-1.5">
                  <span aria-hidden="true" className="bg-success size-1.5 rounded-full" />
                  Open to work
                </span>
              </InlineList>
            </p>
          </div>
        </div>
        <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-3 max-md:-mx-1">
          <div className="flex items-center gap-2">
            <a href={SOCIAL_LINKS.booking} target="_blank" rel="noopener noreferrer" className="btn-solid h-10 px-4 max-md:h-11">
              <CalendarDays aria-hidden="true" className="size-4" />
              Book a call
            </a>
            <a href={SOCIAL_LINKS.resume} target="_blank" rel="noopener noreferrer" className="btn-outline h-10 px-4 max-md:h-11">
              <FileText aria-hidden="true" className="size-4" />
              Resume
            </a>
          </div>
          <Socials />
        </div>
      </header>

      <Section id={HOME_SECTIONS.projects} title="Projects">
        <Projects />
      </Section>

      <Section id={HOME_SECTIONS.experience} title="Experience">
        <Timeline />
      </Section>

      <Section
        id={HOME_SECTIONS.proof}
        title="Proof of work"
        description={proofItems && <InlineList>{proofItems}</InlineList>}
      >
        <GithubGraph data={githubData} advisories={advisories} compact />
      </Section>

      <Section id={HOME_SECTIONS.writing} title="Writing" action={<Link href="/blog" className="text-toggle hit-44 shrink-0 gap-1.5">All posts<ArrowRight aria-hidden="true" className="size-3.5" /></Link>}>
        <BlogList posts={posts.slice(0, LATEST_POSTS)} as="h3" />
      </Section>
    </PageShell>
  );
}
