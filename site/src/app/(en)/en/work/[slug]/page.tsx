import { notFound } from "next/navigation";
import { pageMeta } from "@/lib/meta";
import { projects, projectBySlug } from "@/content/projects";
import ProjectView from "@/views/ProjectView";

export const dynamicParams = false;
export function generateStaticParams() {
  return projects.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const p = projectBySlug((await params).slug);
  if (!p) return {};
  return pageMeta("en", `/work/${p.slug}/`, p.title.en, p.summary.en, p.cover);
}

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  if (!projectBySlug(slug)) notFound();
  return <ProjectView locale="en" slug={slug} />;
}
