import { SITE_AVATAR, SITE_CITY, SITE_COUNTRY, SITE_NAME, SITE_ROLE, SITE_URL } from "@/lib/site";
import { SOCIAL_LINKS } from "@/lib/social-links";
import { ALL_PROJECTS } from "@/lib/projects-data";
import { EXPERIENCES } from "@/lib/experience-data";
import { techNames } from "@/lib/tech-icons";

const PERSON_ID = `${SITE_URL}/#person`;
const WEBSITE_ID = `${SITE_URL}/#website`;

const employer = EXPERIENCES.find((job) => !job.end);

const PERSON = {
  "@type": "Person",
  "@id": PERSON_ID,
  name: SITE_NAME,
  url: SITE_URL,
  image: `${SITE_URL}${SITE_AVATAR}`,
  jobTitle: SITE_ROLE,
  address: { "@type": "PostalAddress", addressLocality: SITE_CITY, addressCountry: SITE_COUNTRY },
  ...(employer && { worksFor: { "@type": "Organization", name: employer.company, url: employer.href } }),
  sameAs: [SOCIAL_LINKS.github, SOCIAL_LINKS.linkedin, SOCIAL_LINKS.x],
  knowsAbout: [...new Set(ALL_PROJECTS.flatMap(({ tech }) => tech.map((key) => techNames[key])))],
};

const WEBSITE = {
  "@type": "WebSite",
  "@id": WEBSITE_ID,
  name: SITE_NAME,
  url: SITE_URL,
  inLanguage: "en",
  author: { "@id": PERSON_ID },
  publisher: { "@id": PERSON_ID },
};

const PROFILE_PAGE = {
  "@type": "ProfilePage",
  "@id": `${SITE_URL}/`,
  url: SITE_URL,
  name: SITE_NAME,
  inLanguage: "en",
  isPartOf: { "@id": WEBSITE_ID },
  about: { "@id": PERSON_ID },
  mainEntity: { "@id": PERSON_ID },
};

const graph = (page: boolean) => ({ "@context": "https://schema.org", "@graph": page ? [PROFILE_PAGE] : [PERSON, WEBSITE] });

export default function SiteSchema({ page = false }: { page?: boolean }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(graph(page)).replaceAll("<", "<") }}
    />
  );
}
