import type { Locale } from "../_lib/locales";
import { projectGroups } from "../_lib/projects";
import ProjectCard from "./project-card";

type Group = keyof typeof projectGroups;

export default function ProjectGroup({ group, locale, home = false }: {
  group: Group;
  locale: Locale;
  home?: boolean;
}) {
  const items = projectGroups[group];
  const lead = group === "professional" ? items[0] : null;
  // Vizrunot already appears in the homepage hero.
  const pairs = group === "additional" || (home && group === "featured");
  const cards = items.filter((item) => item !== lead && !(home && item.id === "vizrunot"));
  return (
    <>
      {lead && <ProjectCard project={lead} locale={locale} featured />}
      <div className={`studio-project-grid group-${group}${pairs ? " grid-pairs" : ""}`}>
        {cards.map((project) => (
          <ProjectCard key={project.id} project={project} locale={locale} compact={group === "experiments"} />
        ))}
      </div>
    </>
  );
}
