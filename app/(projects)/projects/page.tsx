import ProjectList from "@/components/projects/ProjectList";
import { BASE_URL, META_DESCRIPTION_PROJECTS, PATH_PROJECTS } from "@/lib/constants";
import { getOGData } from "@/lib/utils";
import type { Metadata } from "next";
import { projects } from "./content";

export const metadata: Metadata = {
  title: "Projects",
  description: META_DESCRIPTION_PROJECTS,
  alternates: { canonical: PATH_PROJECTS },
  openGraph: getOGData({
    title: "Selected Projects",
    description: META_DESCRIPTION_PROJECTS,
    url: `${BASE_URL}${PATH_PROJECTS}`,
  }),
};

export default function ProjectsPage() {
  return <ProjectList projects={projects} />;
}
