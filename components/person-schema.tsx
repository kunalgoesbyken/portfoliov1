import { SITE_AVATAR, SITE_CITY, SITE_COUNTRY, SITE_NAME, SITE_ROLE, SITE_URL } from "@/lib/site";
import { SOCIAL_LINKS } from "@/lib/social-links";
import { ALL_PROJECTS } from "@/lib/projects-data";
import { EXPERIENCES } from "@/lib/experience-data";
import { techNames } from "@/lib/tech-icons";

const employer = EXPERIENCES.find((job) => !job.end);

const PERSON_SCHEMA = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: SITE_NAME,
  url: SITE_URL,
  image: `${SITE_URL}${SITE_AVATAR}`,
  jobTitle: SITE_ROLE,
  address: { "@type": "PostalAddress", addressLocality: SITE_CITY, addressCountry: SITE_COUNTRY },
  ...(employer && { worksFor: { "@type": "Organization", name: employer.company, url: employer.href } }),
  sameAs: [SOCIAL_LINKS.github, SOCIAL_LINKS.linkedin, SOCIAL_LINKS.x],
  knowsAbout: [...new Set(ALL_PROJECTS.flatMap(({ tech }) => tech.map((key) => techNames[key])))],
};

export default function PersonSchema() {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(PERSON_SCHEMA).replaceAll("<", "\u003c") }}
    />
  );
}
