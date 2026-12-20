import type { Locale } from "../_lib/locales";
import { selectedProjects } from "../_lib/projects";
import ProjectCard from "./project-card";

export default function SelectedProjects({ locale }: { locale: Locale }) {
  const [lead, ...remaining] = selectedProjects;
  return (
    <>
      <ProjectCard project={lead} locale={locale} featured />
      <div className="studio-project-grid studio-selected-projects">
        {remaining.map((project) => <ProjectCard key={project.id} project={project} locale={locale} />)}
      </div>
    </>
  );
}
