import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import ProjectCard from "./_components/project-card";
import { projects } from "./_lib/projects";

export const metadata: Metadata = { alternates: { canonical: "/" } };

export default function HomePage() {
  return (
    <div className="studio-wrap">
      <section className="studio-hero" aria-labelledby="home-title">
        <div className="studio-hero-copy">
          <h1 id="home-title">I build websites<br className="studio-hero-break" /> and apps.</h1>
          <p>I’m Dato Sebiskveradze, the developer behind Made by Seby. This is where I share the things I make.</p>
          <Link className="studio-button" href="/portfolio">View portfolio</Link>
        </div>
        <div className="studio-signature">
          <Image src="/studio-assets/byseby-wordmark.png" alt="BySeby" width={1564} height={1107} unoptimized preload />
        </div>
      </section>
      <section className="studio-work" aria-labelledby="featured-title">
        <div className="studio-section-heading">
          <h2 id="featured-title">Featured project</h2>
          <Link href="/portfolio" className="studio-link">All projects</Link>
        </div>
        <ProjectCard project={projects[0]} featured />
      </section>
    </div>
  );
}
