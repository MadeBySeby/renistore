import Image from "next/image";
import Link from "next/link";
import { FaLinkedinIn } from "react-icons/fa6";
import { studioPath, type Locale } from "../_lib/locales";
import { projects, selectedProjects } from "../_lib/projects";
import { experience, linkedInUrl } from "../_lib/profile";
import { skills, studioCopy } from "../_lib/studio-copy";
import PortfolioProjects from "./portfolio-projects";
import ProjectCard from "./project-card";
import SkillList from "./skill-list";
import SkillIcon from "./skill-icon";
import CurrentProjects from "./current-projects";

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
      <section className="studio-work" aria-labelledby="current-projects-title">
        <div className="studio-section-heading">
          <h2 id="current-projects-title">{copy.currentProjects}</h2>
          <Link href={studioPath(locale, "/portfolio")} className="studio-link">{copy.allProjects}</Link>
        </div>
        <CurrentProjects locale={locale} />
      </section>
      <section className="studio-work" aria-labelledby="featured-title">
        <div className="studio-section-heading">
          <h2 id="featured-title">{copy.featured}</h2>
        </div>
        <div className="studio-project-grid studio-selected-projects">
          {selectedProjects.map((project) => <ProjectCard key={project.id} project={project} locale={locale} />)}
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
      <section className="studio-work" aria-label={copy.projects}>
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
        <div className="studio-about-links">
          <a className="studio-button" href="mailto:sebiskveradzed@gmail.com">{copy.contact}</a>
          <a className="studio-social-link" href={linkedInUrl} target="_blank" rel="noopener noreferrer">
            <FaLinkedinIn size={20} aria-hidden="true" focusable="false" />
            LinkedIn
          </a>
        </div>
      </header>
      <section className="studio-work" aria-labelledby="experience-title">
        <div className="studio-section-heading">
          <h2 id="experience-title">{copy.experience}</h2>
        </div>
        <ol className="studio-timeline" role="list">
          {experience.map((job) => (
            <li key={job.company} className={`studio-timeline-entry${job.end ? "" : " studio-timeline-current"}`}>
              <p className="studio-timeline-period">
                <time dateTime={job.start.dateTime}>{job.start.label[locale]}</time>
                <span> — </span>
                {job.end ? <time dateTime={job.end.dateTime}>{job.end.label[locale]}</time> : <span>{copy.present}</span>}
              </p>
              <article className="studio-timeline-content">
                <div className="studio-timeline-heading">
                  <h3>{job.company}</h3>
                  {!job.end && <span className="studio-status">{copy.currentRole}</span>}
                </div>
                <p className="studio-timeline-role">{job.role[locale]}</p>
                <p className="studio-timeline-description">{copy[job.description]}</p>
              </article>
            </li>
          ))}
        </ol>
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
              <div className="studio-skill-heading">
                <span className="studio-skill-icon"><SkillIcon kind={group.id} /></span>
                <h2 id={`skill-${group.id}`}>{copy.skillGroups[group.id].title}</h2>
              </div>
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
