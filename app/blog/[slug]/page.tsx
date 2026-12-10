import type { Metadata } from "next";
import Image from "next/image";
import { notFound, redirect } from "next/navigation";
import { MDXRemote, type MDXRemoteProps } from "next-mdx-remote/rsc";
import { FaMedium } from "react-icons/fa";
import remarkGfm from "remark-gfm";
import rehypePrettyCode from "rehype-pretty-code";
import PageShell from "@/components/ui/page-shell";
import { Heading } from "@/components/ui/heading";
import { getMDXComponents } from "@/mdx-components";
import { getAllBlogs, getSingleBlog, type Blog } from "@/util/mdx_clean";
import { formatDate } from "@/lib/utils";
import { LCP_IMAGE_PROPS } from "@/lib/image";

type PageProps = { params: Promise<{ slug: string }> };

const MDX_OPTIONS: MDXRemoteProps["options"] = {
  mdxOptions: {
    remarkPlugins: [remarkGfm],
    rehypePlugins: [[rehypePrettyCode, { theme: "github-dark-dimmed", keepBackground: true }]],
  },
};

export const generateStaticParams = async () =>
  (await getAllBlogs()).filter((post) => !post.externalUrl && post.slug).map((post) => ({ slug: post.slug! }));

const loadBlog = async (slug: string): Promise<Blog | null> => getSingleBlog(slug).catch(() => null);

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const blog = await loadBlog(slug);
  return {
    title: blog?.data.title ?? "Blog",
    description: blog?.data.description ?? "Reading a blog...",
    alternates: { canonical: `/blog/${slug}` },
  };
}

export default async function SingleBlogPage({ params }: PageProps) {
  const { slug } = await params;
  const blog = await loadBlog(slug);
  if (!blog) notFound();

  const { content, data } = blog;
  if (data.externalUrl) redirect(data.externalUrl);

  return (
    <PageShell>
      <Heading as="h1" size="xl">
        {data.title ?? slug}
      </Heading>

      <p className="mt-3 flex flex-wrap items-center gap-x-2 font-custom2 text-sm text-fg-subtle">
        {data.date && <time dateTime={data.date}>{formatDate(data.date)}</time>}
        {data.date && data.crossPostUrl && <span aria-hidden="true">·</span>}
        {data.crossPostUrl && (
          <a href={data.crossPostUrl} className="link-underline inline-flex items-center gap-1.5" target="_blank" rel="noopener noreferrer">
            <FaMedium aria-hidden="true" className="size-3.5" />
            Read on Medium
          </a>
        )}
      </p>

      {data.image && (
        <div className="my-8">
          <Image
            src={data.image.replace(/^\/public/, "")}
            alt={data.title ?? ""}
            width={1200}
            height={600}
            {...LCP_IMAGE_PROPS}
            className="h-auto w-full rounded-lg border border-line object-cover"
          />
        </div>
      )}

      <div className="prose max-w-none font-custom2">
        <MDXRemote source={content} components={getMDXComponents({})} options={MDX_OPTIONS} />
      </div>

      {data.crossPostUrl && (
        <p className="border-line text-fg-muted mt-12 border-t pt-6 font-custom2 text-sm">
          Also published on{" "}
          <a href={data.crossPostUrl} className="link-underline" target="_blank" rel="noopener noreferrer">
            Medium
          </a>
          .
        </p>
      )}
    </PageShell>
  );
}
