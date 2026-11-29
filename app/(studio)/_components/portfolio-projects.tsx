"use client";

import { useState } from "react";
import type { Locale } from "../_lib/locales";
import { projects, type Project } from "../_lib/projects";
import { studioCopy } from "../_lib/studio-copy";
import ProjectCard from "./project-card";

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
  const featured = sortOrder === "featured" ? projects[0] : undefined;
  const selected = sortOrder === "featured" ? projects.slice(1, 3) : [];
  const gridProjects = sortOrder === "featured" ? projects.slice(3) : [...projects].sort(comparisons[sortOrder]);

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
      {featured && <ProjectCard project={featured} locale={locale} featured />}
      {selected.length > 0 && (
        <div className="studio-project-grid studio-selected-projects">
          {selected.map((project) => <ProjectCard key={project.id} project={project} locale={locale} />)}
        </div>
      )}
      <div className="studio-project-grid">
        {gridProjects.map((project) => <ProjectCard key={project.id} project={project} locale={locale} />)}
      </div>
    </>
  );
}
