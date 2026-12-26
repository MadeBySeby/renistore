import Image from "next/image";
import Link from "next/link";
import { studioPath, type Locale } from "../_lib/locales";
import type { Project } from "../_lib/projects";
import { studioCopy } from "../_lib/studio-copy";
import { vizrunot } from "../_lib/vizrunot";
import { VizrunotScreens } from "./vizrunot";
import { setflow } from "../_lib/setflow";
import SetFlowScreens from "./setflow-screens";
import SkillList from "./skill-list";

export default function ProjectCard({
  project,
  locale,
  featured = false,
  compact = false,
}: {
  project: Project;
  locale: Locale;
  featured?: boolean;
  compact?: boolean;
}) {
  const copy = studioCopy[locale];
  const { image, link } = project;
  const preview = project.id === "terminal" || project.id === "artwear";
  const Screens = project.id === vizrunot.id ? VizrunotScreens
    : project.id === setflow.id ? SetFlowScreens : null;
  const cardClass = [
    "project-card",
    featured && "project-card-featured",
    !image && !Screens && "project-card-text",
    link && "page" in link && "project-card-detail",
  ].filter(Boolean).join(" ");
  const label = link && copy.actions[link.action];

  return (
    <article className={cardClass} id={project.id}>
      {Screens && <Screens locale={locale} eager={featured} />}
      {image && !compact && (
        <div className={`project-image project-image-${project.id}`}>
          <Image
            src={`/studio-assets/${preview ? "previews/" : ""}${project.id}.webp`}
            width={image.width}
            height={image.height}
            alt={image.alt[locale]}
            unoptimized
            loading={featured ? "eager" : "lazy"}
            fetchPriority={featured ? "high" : undefined}
          />
        </div>
      )}
      <div className="project-copy">
        {project.current && (
          <span className="studio-status">
            {project.current === "collaboration" ? copy.ongoingCollaboration : copy.currentWork}
          </span>
        )}
        <p className="project-category">{copy.types[project.category]}</p>
        <h3>{project.title}</h3>
        {project.highlight && <strong className="project-highlight">{project.highlight[locale]}</strong>}
        <p>{project.description[locale]}</p>
        {project.skills && !compact && (
          <div className="project-skills">
            <p>
              {link && "page" in link ? (
                <Link prefetch={false} className="project-skills-link" href={studioPath(locale, link.page) + "#skills"} aria-label={`${copy.skillsUsed} · ${project.title}`}>
                  {copy.skillsUsed}
                </Link>
              ) : copy.skillsUsed}
            </p>
            <SkillList skills={project.skills} />
          </div>
        )}
        {link && ("page" in link ? (
          <div className="project-actions">
            <Link prefetch className="studio-link project-detail-link" href={studioPath(locale, link.page)} aria-label={`${label} · ${project.title}`}>
              {label}
            </Link>
            {project.appStore && (
              <a className="studio-link project-store-link" href={project.appStore} aria-label={`${copy.actions.appStore} · ${project.title}`}>
                {copy.actions.appStore}
              </a>
            )}
            {project.storefront && (
              <a className="studio-link project-store-link" href={project.storefront[locale]}>
                {copy.actions.store}
              </a>
            )}
          </div>
        ) : (
          <a className="studio-link" href={typeof link.href === "string" ? link.href : link.href[locale]} aria-label={`${label} · ${project.title}`}>
            {label}
          </a>
        ))}
      </div>
    </article>
  );
}
