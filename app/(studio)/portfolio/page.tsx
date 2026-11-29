import type { Metadata } from "next";
import ProjectCard from "../_components/project-card";
import { projects } from "../_lib/projects";

export const metadata: Metadata = {
  title: "Portfolio",
  description: "Explore the websites, mobile apps, and games built by Made by Seby.",
  alternates: { canonical: "/portfolio" },
};

export default function PortfolioPage() {
  const [featured, ...otherProjects] = projects;

  return (
    <div className="studio-wrap">
      <section className="studio-page-intro">
        <h1>Portfolio</h1>
        <p>Websites, mobile apps, and games I’ve built.</p>
      </section>
      <section className="studio-work studio-portfolio" aria-labelledby="projects-title">
        <h2 className="studio-sr-only" id="projects-title">Projects</h2>
        <ProjectCard project={featured} featured />
        <div className="studio-project-grid">
          {otherProjects.map((project) => <ProjectCard key={project.id} project={project} />)}
        </div>
      </section>
    </div>
  );
}
