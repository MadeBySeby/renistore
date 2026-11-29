import type { Locale } from "../_lib/locales";
import { currentProjects } from "../_lib/projects";
import ProjectCard from "./project-card";

export default function CurrentProjects({ locale }: { locale: Locale }) {
  const [lead, ...remaining] = currentProjects;

  return (
    <>
      {lead && <ProjectCard project={lead} locale={locale} featured />}
      {remaining.length > 0 && (
        <div className="studio-project-grid studio-selected-projects studio-current-secondary">
          {remaining.map((project) => <ProjectCard key={project.id} project={project} locale={locale} />)}
        </div>
      )}
    </>
  );
}
