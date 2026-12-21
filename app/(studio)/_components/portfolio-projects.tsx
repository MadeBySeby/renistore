"use client";

import { useState } from "react";
import type { Locale } from "../_lib/locales";
import { projects, projectGroups, type Project } from "../_lib/projects";
import { studioCopy } from "../_lib/studio-copy";
import ProjectCard from "./project-card";
import ProjectGroup from "./project-group";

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
  const gridProjects = sortOrder === "featured" ? null : [...projects].sort(comparisons[sortOrder]);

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
      {gridProjects ? (
        <div className="studio-project-grid">
          {gridProjects.map((project) => <ProjectCard key={project.id} project={project} locale={locale} />)}
        </div>
      ) : (Object.keys(projectGroups) as (keyof typeof projectGroups)[]).map((group) => (
        <section key={group} className="studio-project-section" aria-labelledby={`${group}-title`}>
          <div className="studio-section-heading"><h2 id={`${group}-title`}>{copy[group]}</h2></div>
          <ProjectGroup group={group} locale={locale} />
        </section>
      ))}
    </>
  );
}
