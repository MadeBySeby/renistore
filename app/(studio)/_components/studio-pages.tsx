import Image from "next/image";
import Link from "next/link";
import { studioPath, type Locale } from "../_lib/locales";
import { projects } from "../_lib/projects";
import { skills, studioCopy } from "../_lib/studio-copy";
import PortfolioProjects from "./portfolio-projects";
import ProjectCard from "./project-card";
import SkillList from "./skill-list";
import SkillIcon from "./skill-icon";

type LocaleProps = { locale: Locale };

export function Home({ locale }: LocaleProps) {
  const copy = studioCopy[locale];

  return (
    <div className="studio-wrap">
      <section className="studio-hero" aria-labelledby="home-title">
        <p className="studio-eyebrow">{copy.homeEyebrow}</p>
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
        <div className="studio-project-grid studio-selected-projects">
          {projects.slice(1, 3).map((project) => <ProjectCard key={project.id} project={project} locale={locale} />)}
        </div>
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
          <article className="studio-experience-current">
            <span className="studio-status">{copy.currentRole}</span>
            <h3>SpaceCargo</h3>
            <p>{copy.spaceCargo}</p>
          </article>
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
      <div className="studio-work">
        <div className="studio-skills-grid">
          {skills.map((group) => (
            <section className={`studio-skill-card studio-skill-card-${group.id}`} key={group.id} aria-labelledby={`skill-${group.id}`}>
              <div className="studio-skill-icon"><SkillIcon kind={group.id} /></div>
              <h2 id={`skill-${group.id}`}>{copy.skillGroups[group.id].title}</h2>
              <p>{copy.skillGroups[group.id].description}</p>
              <SkillList skills={group.tools} />
              <div className="studio-skill-projects">
                <span>{copy.skillsInPractice}</span>
                <ul role="list">
                  {group.projects.map((id) => (
                    <li key={id}>
                      <Link href={`${studioPath(locale, "/portfolio")}#${id}`}>
                        {projects.find((project) => project.id === id)?.title}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            </section>
          ))}
        </div>
        <section className="studio-foundations" aria-labelledby="foundations-title">
          <div>
            <h2 id="foundations-title">{copy.foundations}</h2>
            <p>{copy.foundationsIntro}</p>
          </div>
          <SkillList skills={["Git / GitHub", "Python", `.NET (${copy.basic})`]} />
        </section>
      </div>
    </div>
  );
}

export function TerminalGallery({ locale }: LocaleProps) {
  const copy = studioCopy[locale];
  const project = projects.find(({ id }) => id === "terminal");
  const screens = [
    { id: "client", src: "terminal.webp", ...copy.terminalScreens.client },
    { id: "staff", src: "terminal-staff.webp", ...copy.terminalScreens.staff },
  ];

  return (
    <div className="studio-wrap">
      <header className="studio-gallery-intro studio-page-intro">
        <Link className="studio-link" href={studioPath(locale, "/portfolio")}>{copy.backToPortfolio}</Link>
        <h1>Terminal</h1>
        <span className="studio-status">{copy.currentWork}</span>
        <p>{copy.terminalIntro}</p>
        {project?.skills && (
          <div className="project-skills studio-terminal-skills">
            <p>{copy.skillsUsed}</p>
            <SkillList skills={project.skills} />
          </div>
        )}
      </header>
      <div className="studio-work studio-terminal-gallery">
        <p className="studio-gallery-note">{copy.terminalDemo}</p>
        {screens.map((screen) => (
          <figure key={screen.id} id={screen.id}>
            <figcaption>
              <div>
                <h2>{screen.title}</h2>
                <p>{screen.description}</p>
              </div>
              <a className="studio-link" href={`/studio-assets/${screen.src}`} target="_blank" rel="noopener noreferrer" aria-label={`${copy.fullScreenshot} · ${screen.title}`}>
                {copy.fullScreenshot}
              </a>
            </figcaption>
            <Image
              src={`/studio-assets/${screen.src}`}
              alt={`${screen.title} — ${screen.description}`}
              width={1920}
              height={1280}
              unoptimized
              loading={screen.id === "client" ? "eager" : "lazy"}
            />
          </figure>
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
