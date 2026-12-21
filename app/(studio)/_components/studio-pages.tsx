import Image from "next/image";
import Link from "next/link";
import { FaLinkedinIn } from "react-icons/fa6";
import { studioPath, type Locale } from "../_lib/locales";
import { getProject } from "../_lib/projects";
import { employment, independent, linkedInUrl } from "../_lib/profile";
import { skills, studioCopy } from "../_lib/studio-copy";
import PortfolioProjects from "./portfolio-projects";
import ProjectGroup from "./project-group";
import { caseCopy } from "../_lib/case-copy";
import CaseDetails from "./case-details";
import { setflow, setflowCopy } from "../_lib/setflow";
import SkillList from "./skill-list";
import SkillIcon from "./skill-icon";
import { FiArrowRight, FiMapPin } from "react-icons/fi";
import { vizrunot, vizrunotCopy } from "../_lib/vizrunot";
import { VizrunotSpotlight } from "./vizrunot";

type LocaleProps = { locale: Locale };

export function Home({ locale }: LocaleProps) {
  const copy = studioCopy[locale];

  return (
    <div className="studio-wrap">
      <section className="studio-hero" aria-labelledby="home-title">
        <div className="studio-intro">
          <p className="studio-eyebrow"><FiMapPin aria-hidden="true" />{copy.homeEyebrow}</p>
          <h1 id="home-title">{copy.homeTitle}</h1>
          <p>{copy.homeIntro}</p>
          <div className="studio-about-links">
            <Link className="studio-button" href={studioPath(locale, "/portfolio")}>{copy.viewPortfolio}<FiArrowRight aria-hidden="true" /></Link>
            <Link className="studio-link" href={studioPath(locale, "/about")}>{copy.aboutTitle}</Link>
          </div>
        </div>
        <VizrunotSpotlight locale={locale} />
      </section>
      <section className="studio-work" aria-labelledby="current-projects-title">
        <div className="studio-section-heading">
          <h2 id="current-projects-title">{copy.professional}</h2>
          <Link href={studioPath(locale, "/portfolio")} className="studio-link">{copy.allProjects}</Link>
        </div>
        <ProjectGroup group="professional" locale={locale} home />
      </section>
      <section className="studio-work" aria-labelledby="featured-title">
        <div className="studio-section-heading">
          <h2 id="featured-title">{copy.featured}</h2>
        </div>
        <ProjectGroup group="featured" locale={locale} home />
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
      <section className="studio-work studio-portfolio-work" aria-label={copy.projects}>
        <PortfolioProjects locale={locale} />
      </section>
    </div>
  );
}

export function About({ locale }: LocaleProps) {
  const copy = studioCopy[locale];
  const roles = {
    vizrunot: { text: vizrunotCopy[locale].timeline, page: vizrunot.link.page },
    setflow: { text: setflowCopy[locale].timeline, page: setflow.link.page },
    spaceCargo: { text: copy.spaceCargo, page: "/portfolio/terminal" },
    shavi: { text: getProject("shavi").description[locale], page: null },
    spy: { text: getProject("spy").description[locale], page: "/portfolio/spy" },
    artwear: { text: copy.artwear, page: null },
  } as const;
  const timelines = [
    { id: "experience", jobs: employment },
    { id: "independent", jobs: independent },
  ] as const;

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
      {timelines.map(({ id, jobs }) => (
        <section key={id} className="studio-work" aria-labelledby={`${id}-title`}>
          <div className="studio-section-heading">
            <h2 id={`${id}-title`}>{copy[id]}</h2>
          </div>
          <ol className="studio-timeline" role="list">
            {jobs.map((job) => {
              const { text, page } = roles[job.description];
              return (
                <li key={job.company} className="studio-timeline-entry">
                  <p className="studio-timeline-period">
                    {job.start ? (
                      <>
                        <time dateTime={job.start.dateTime}>{job.start.label[locale]}</time>
                        <span> — </span>
                        {job.end ? <time dateTime={job.end.dateTime}>{job.end.label[locale]}</time> : <span className="studio-status">{copy.present}</span>}
                      </>
                    ) : job.description === "spy" ? getProject("spy").highlight?.[locale] : copy.ongoingCollaboration}
                  </p>
                  <article className="studio-timeline-content">
                    <h3>{job.company}</h3>
                    <p className="studio-timeline-role">{job.role[locale]}</p>
                    <p className="studio-timeline-description">{text}</p>
                    {page && <Link className="studio-link" href={studioPath(locale, page)}>{copy.actions.caseStudy}</Link>}
                  </article>
                </li>
              );
            })}
          </ol>
        </section>
      ))}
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
                  {group.projects.map((id) => {
                    const project = getProject(id);
                    const href = project.link && "page" in project.link
                      ? studioPath(locale, project.link.page)
                      : `${studioPath(locale, "/portfolio")}#${id}`;
                    return <li key={id}><Link href={href}>{project.title}</Link></li>;
                  })}
                </ul>
              </div>
            </section>
          ))}
        </div>
        <section className="studio-foundations" aria-labelledby="coursework-title">
          <div>
            <h2 id="coursework-title">{copy.coursework}</h2>
            <p>{copy.courseworkIntro}</p>
          </div>
          <SkillList skills={[".NET", "C#", "C++", "Python", "SQL"]} />
        </section>
      </div>
    </div>
  );
}

export function TerminalGallery({ locale }: LocaleProps) {
  const copy = studioCopy[locale];
  const project = getProject("terminal");
  const cargo = caseCopy[locale].cargo;
  const screens = [
    { id: "client", src: "terminal.webp", ...copy.terminalScreens.client },
    { id: "staff", src: "terminal-staff.webp", ...copy.terminalScreens.staff },
  ];

  return (
    <div className="studio-wrap">
      <header className="studio-gallery-intro studio-page-intro">
        <Link className="studio-link" href={studioPath(locale, "/portfolio") + "#terminal"}>{copy.backToPortfolio}</Link>
        <h1>{project.title}</h1>
        <span className="studio-status">{copy.currentWork}</span>
        <p>{copy.terminalIntro}</p>
        <dl className="cargo-facts">
          {cargo.facts.map(([label, value]) => (
            <div key={label}><dt>{label}</dt><dd>{value}</dd></div>
          ))}
        </dl>
        {project.skills && (
          <div className="project-skills studio-terminal-skills">
            <p>{copy.skillsUsed}</p>
            <SkillList skills={project.skills} />
          </div>
        )}
      </header>
      <CaseDetails heading={cargo.heading} details={cargo.details} />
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
  const project = getProject("mafia");

  return (
    <div className="studio-wrap">
      <header className="studio-gallery-intro studio-page-intro">
        <Link className="studio-link" href={studioPath(locale, "/portfolio") + "#mafia"}>{copy.backToPortfolio}</Link>
        <h1>Mafia</h1>
        <p>{copy.mafiaIntro}</p>
        {project.skills && (
          <div className="project-skills">
            <p>{copy.skillsUsed}</p>
            <SkillList skills={project.skills} />
          </div>
        )}
      </header>
      <CaseDetails heading={copy.howItWorks} details={caseCopy[locale].mafia} />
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
