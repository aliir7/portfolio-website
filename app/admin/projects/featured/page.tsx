import FeaturedProjects from "@/components/admin/featured-projects";
import { getProjectsQuery } from "@/query/content.query";

export default async function FeaturedProjectsPage() {
  const projects = await getProjectsQuery({ publishedOnly: true });
  return <FeaturedProjects projects={projects.map(({ id, title, featuredOrder }) => ({ id, title: title.fa, featuredOrder }))} />;
}
