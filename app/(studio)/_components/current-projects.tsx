import type { Locale } from "../_lib/locales";
import { vizrunot } from "../_lib/vizrunot";
import { currentProjects } from "../_lib/projects";
import ProjectCard from "./project-card";

export default function CurrentProjects({ locale, showLead = true }: { locale: Locale; showLead?: boolean }) {
  const remaining = currentProjects.filter(({ id }) => id !== vizrunot.id);

  return (
    <>
      {showLead && <ProjectCard project={vizrunot} locale={locale} featured />}
      {remaining.length > 0 && (
        <div className="studio-project-grid studio-selected-projects studio-current-secondary">
          {remaining.map((project) => <ProjectCard key={project.id} project={project} locale={locale} />)}
        </div>
      )}
    </>
  );
}
