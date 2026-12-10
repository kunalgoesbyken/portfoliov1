import { PROOF_OF_WORK_PATH, SITE_LOCATION, SITE_NAME, SITE_ROLE, SITE_URL } from "@/lib/site";
import { CONTACT_EMAIL, SOCIAL_LINKS } from "@/lib/social-links";
import { ALL_PROJECTS, projectLinkEntries, projectPath, type Project } from "@/lib/projects-data";
import { EXPERIENCES, experiencePeriod, type Experience } from "@/lib/experience-data";
import { techNames } from "@/lib/tech-icons";
import { getAllBlogs, type BlogMeta } from "@/util/mdx_clean";

export const dynamic = "force-static";
export const revalidate = 3600;

const LATEST_POSTS = 10;

const absolute = (href: string) => (href.startsWith("/") ? `${SITE_URL}${href}` : href);

const link = (label: string, href: string) => `[${label}](${absolute(href)})`;

const section = (title: string, lines: string[]) => [`## ${title}`, ...lines, ""];

const experienceBlock = (job: Experience) => [
  `### ${job.designation}, ${job.company}`,
  `${experiencePeriod(job)} | ${job.location}`,
  ...job.highlights.map((highlight) => `- ${highlight}`),
  "",
];

const projectBlock = (project: Project) => [
  `### ${link(project.title, projectPath(project.slug))}`,
  `${project.category}. ${project.description}`,
  `Links: ${projectLinkEntries(project)
    .map(({ label, href }) => link(label, href))
    .join(", ")}`,
  `Stack: ${project.tech.map((key) => techNames[key]).join(", ")}`,
  "",
];

const postLine = (post: BlogMeta) =>
  `- ${link(post.title ?? "Untitled", post.externalUrl ?? `/blog/${post.slug}`)}${post.date ? ` (${post.date})` : ""}`;

export async function GET() {
  const posts = (await getAllBlogs()).slice(0, LATEST_POSTS);
  const current = EXPERIENCES.find((job) => !job.end);

  const lines = [
    `# ${SITE_NAME}`,
    "",
    `> ${SITE_ROLE} engineer in ${SITE_LOCATION}.${current ? ` Currently ${current.designation} at ${current.company}.` : ""}`,
    "",
    ...section("Contact", [
      `- Site: ${SITE_URL}`,
      `- GitHub: ${SOCIAL_LINKS.github}`,
      `- LinkedIn: ${SOCIAL_LINKS.linkedin}`,
      `- X: ${SOCIAL_LINKS.x}`,
      `- Email: ${CONTACT_EMAIL}`,
      `- Resume: ${absolute(SOCIAL_LINKS.resume)}`,
      `- Book a call: ${SOCIAL_LINKS.booking}`,
    ]),
    ...section("Pages on the site", [
      `- ${link("Home", "/")}`,
      `- ${link("Projects", "/projects")}`,
      ...ALL_PROJECTS.map(({ title, slug }) => `- ${link(title, projectPath(slug))}`),
      `- ${link("Proof of work", PROOF_OF_WORK_PATH)}`,
      `- ${link("Blog", "/blog")}`,
    ]),
    ...section("Experience", EXPERIENCES.flatMap(experienceBlock)),
    ...section("Projects", ALL_PROJECTS.flatMap(projectBlock)),
    ...section("Writing", posts.map(postLine)),
  ];

  return new Response(`${lines.join("\n").trimEnd()}\n`, {
    headers: { "Content-Type": "text/markdown; charset=utf-8" },
  });
}
