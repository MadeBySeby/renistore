"use client";

import { useState } from "react";
import { projects, type Project } from "../_lib/projects";
import ProjectCard from "./project-card";

type SortOrder = "featured" | "name-asc" | "name-desc" | "category";

function compareNames(first: Project, second: Project) {
  return first.title.localeCompare(second.title, "en");
}

const sortOptions: Record<SortOrder, {
  label: string;
  compare?: (first: Project, second: Project) => number;
}> = {
  featured: { label: "Featured" },
  "name-asc": { label: "Name (A–Z)", compare: compareNames },
  "name-desc": { label: "Name (Z–A)", compare: (first, second) => compareNames(second, first) },
  category: {
    label: "Project type",
    compare: (first, second) => first.category.localeCompare(second.category, "en") || compareNames(first, second),
  },
};

export default function PortfolioProjects() {
  const [sortOrder, setSortOrder] = useState<SortOrder>("featured");
  const { compare } = sortOptions[sortOrder];
  const featured = compare ? undefined : projects[0];
  const gridProjects = compare ? [...projects].sort(compare) : projects.slice(1);

  return (
    <>
      <div className="studio-sort">
        <label htmlFor="portfolio-sort">Sort by</label>
        <span className="studio-sort-control">
          <select
            id="portfolio-sort"
            value={sortOrder}
            onChange={(event) => setSortOrder(event.target.value as SortOrder)}
          >
            {Object.entries(sortOptions).map(([value, option]) => (
              <option key={value} value={value}>{option.label}</option>
            ))}
          </select>
        </span>
      </div>
      {featured && <ProjectCard project={featured} featured />}
      <div className="studio-project-grid">
        {gridProjects.map((project) => <ProjectCard key={project.id} project={project} />)}
      </div>
    </>
  );
}
