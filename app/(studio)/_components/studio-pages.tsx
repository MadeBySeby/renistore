import Image from "next/image";
import Link from "next/link";
import { studioPath, type Locale } from "../_lib/locales";
import { projects } from "../_lib/projects";
import { skills, studioCopy } from "../_lib/studio-copy";
import PortfolioProjects from "./portfolio-projects";
import ProjectCard from "./project-card";
import SkillList from "./skill-list";

type LocaleProps = { locale: Locale };

export function Home({ locale }: LocaleProps) {
  const copy = studioCopy[locale];

  return (
    <div className="studio-wrap">
      <section className="studio-hero" aria-labelledby="home-title">
        <h1 id="home-title">{copy.homeTitle}</h1>
        <p>{copy.homeIntro}</p>
        <Link className="studio-button" href={studioPath(locale, "/portfolio")}>{copy.viewPortfolio}</Link>
      </section>
      <section className="studio-work" aria-labelledby="featured-title">
        <div className="studio-section-heading">
          <h2 id="featured-title">{copy.featured}</h2>
          <Link href={studioPath(locale, "/portfolio")} className="studio-link">{copy.allProjects}</Link>
        </div>
        <ProjectCard project={projects[0]} locale={locale} featured />
      </section>
    </div>
  );
}

export function Portfolio({ locale }: LocaleProps) {
  const copy = studioCopy[locale];

  return (
    <div className="studio-wrap">
      <header className="studio-page-intro">
        <h1>{copy.nav["/portfolio"]}</h1>
        <p>{copy.portfolioIntro}</p>
      </header>
      <section className="studio-work" aria-labelledby="projects-title">
        <h2 className="studio-sr-only" id="projects-title">{copy.projects}</h2>
        <PortfolioProjects locale={locale} />
      </section>
    </div>
  );
}

export function About({ locale }: LocaleProps) {
  const copy = studioCopy[locale];

  return (
    <div className="studio-wrap">
      <header className="studio-page-intro studio-about">
        <h1>{copy.aboutTitle}</h1>
        <p>{copy.aboutIntro}</p>
        <a className="studio-button" href="mailto:sebiskveradzed@gmail.com">{copy.contact}</a>
      </header>
      <section className="studio-work" aria-labelledby="experience-title">
        <div className="studio-section-heading">
          <h2 id="experience-title">{copy.experience}</h2>
        </div>
        <div className="studio-experience studio-project-grid">
          <article><h3>SpaceCargo</h3><p>{copy.spaceCargo}</p></article>
          <article><h3>Shavi Projects</h3><p>{copy.shavi}</p></article>
          <article><h3>Artwear</h3><p>{copy.artwear}</p></article>
        </div>
      </section>
    </div>
  );
}

export function Skills({ locale }: LocaleProps) {
  const copy = studioCopy[locale];

  return (
    <div className="studio-wrap">
      <header className="studio-page-intro">
        <h1>{copy.nav["/skills"]}</h1>
        <p>{copy.skillsIntro}</p>
      </header>
      <div className="studio-work studio-skills-grid">
        {skills.map((group, index) => (
          <section key={copy.skillGroups[index]}>
            <h2>{copy.skillGroups[index]}</h2>
            <SkillList skills={index === 3 ? [...group, `.NET (${copy.basic})`] : group} />
          </section>
        ))}
      </div>
    </div>
  );
}

export function MafiaGallery({ locale }: LocaleProps) {
  const copy = studioCopy[locale];
  const project = projects.find(({ id }) => id === "mafia");

  return (
    <div className="studio-wrap">
      <header className="studio-gallery-intro studio-page-intro">
        <Link className="studio-link" href={studioPath(locale, "/portfolio")}>{copy.backToPortfolio}</Link>
        <h1>Mafia</h1>
        {project?.skills && (
          <div className="project-skills">
            <p>{copy.skillsUsed}</p>
            <SkillList skills={project.skills} />
          </div>
        )}
      </header>
      <div className="studio-work studio-gallery">
        {copy.mafiaShots.map((caption, index) => (
          <figure key={caption}>
            <Image
              src={`/studio-assets/mafia-${index + 1}.webp`}
              alt={caption}
              width={603}
              height={1311}
              unoptimized
            />
            <figcaption>{caption}</figcaption>
          </figure>
        ))}
      </div>
    </div>
  );
}
