"use client";

import { useState } from "react";
import type { Locale } from "../_lib/locales";
import { projects, selectedProjects, otherProjects, type Project } from "../_lib/projects";
import { studioCopy } from "../_lib/studio-copy";
import ProjectCard from "./project-card";
import CurrentProjects from "./current-projects";

type SortOrder = keyof typeof studioCopy.en.sortOptions;

export default function PortfolioProjects({ locale }: { locale: Locale }) {
  const [sortOrder, setSortOrder] = useState<SortOrder>("featured");
  const copy = studioCopy[locale];
  const compareNames = (first: Project, second: Project) => first.title.localeCompare(second.title, locale);
  const comparisons = {
    "name-asc": compareNames,
    "name-desc": (first: Project, second: Project) => compareNames(second, first),
    category: (first: Project, second: Project) =>
      copy.types[first.category].localeCompare(copy.types[second.category], locale) || compareNames(first, second),
  };
  const gridProjects = sortOrder === "featured" ? otherProjects : [...projects].sort(comparisons[sortOrder]);

  return (
    <>
      <div className="studio-sort">
        <label htmlFor="portfolio-sort">{copy.sortBy}</label>
        <span className="studio-sort-control">
          <select id="portfolio-sort" value={sortOrder} onChange={(event) => setSortOrder(event.target.value as SortOrder)}>
            {Object.entries(copy.sortOptions).map(([value, label]) => (
              <option key={value} value={value}>{label}</option>
            ))}
          </select>
        </span>
      </div>
      {sortOrder === "featured" && (
        <>
          <section className="studio-project-section" aria-labelledby="current-projects-title">
            <div className="studio-section-heading"><h2 id="current-projects-title">{copy.currentProjects}</h2></div>
            <CurrentProjects locale={locale} />
          </section>
          <section className="studio-project-section" aria-labelledby="selected-projects-title">
            <div className="studio-section-heading"><h2 id="selected-projects-title">{copy.featured}</h2></div>
            <div className="studio-project-grid studio-selected-projects">
              {selectedProjects.map((project) => <ProjectCard key={project.id} project={project} locale={locale} />)}
            </div>
          </section>
          <div className="studio-section-heading"><h2>{copy.otherProjects}</h2></div>
        </>
      )}
      <div className="studio-project-grid">
        {gridProjects.map((project) => <ProjectCard key={project.id} project={project} locale={locale} />)}
      </div>
    </>
  );
}
