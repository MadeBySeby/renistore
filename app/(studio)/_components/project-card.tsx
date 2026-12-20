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
}: {
  project: Project;
  locale: Locale;
  featured?: boolean;
}) {
  const copy = studioCopy[locale];
  const { image, link } = project;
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
      {image && (
        <div className={`project-image project-image-${project.id}`}>
          <Image
            src={`/studio-assets/${project.id}.webp`}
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
        <p>{project.description[locale]}</p>
        {project.skills && (
          <div className="project-skills">
            <p>{copy.skillsUsed}</p>
            <SkillList skills={project.skills} />
          </div>
        )}
        {link && ("page" in link ? (
          <div className="project-actions">
            <Link className="studio-link project-detail-link" href={studioPath(locale, link.page)}>
              {label}
            </Link>
            {project.appStore && (
              <a className="studio-link project-store-link" href={project.appStore}>
                {copy.actions.appStore}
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
