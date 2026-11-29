import type { Metadata } from "next";
import PortfolioProjects from "../_components/portfolio-projects";

export const metadata: Metadata = {
  title: "Portfolio",
  description: "Explore the websites, mobile apps, and games built by Made by Seby.",
  alternates: { canonical: "/portfolio" },
};

export default function PortfolioPage() {
  return (
    <div className="studio-wrap">
      <section className="studio-page-intro">
        <h1>Portfolio</h1>
        <p>Websites, mobile apps, and games I’ve built.</p>
      </section>
      <section className="studio-work studio-portfolio" aria-labelledby="projects-title">
        <h2 className="studio-sr-only" id="projects-title">Projects</h2>
        <PortfolioProjects />
      </section>
    </div>
  );
}
