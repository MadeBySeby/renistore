import Image from "next/image";
import type { Project } from "../_lib/projects";

export default function ProjectCard({
  project,
  featured = false,
}: {
  project: Project;
  featured?: boolean;
}) {
  return (
    <article className={featured ? "project-card project-card-featured" : "project-card"}>
      <div className={`project-image project-image-${project.id}`}>
        <Image
          src={`/studio-assets/${project.id}.webp`}
          {...project.image}
          unoptimized
        />
      </div>
      <div className="project-copy">
        <p className="project-category">
          {project.category}{project.status && ` · ${project.status}`}
        </p>
        <h3>{project.title}</h3>
        <p>{project.description}</p>
        {project.link && (
          <a className="studio-link" href={project.link.href} aria-label={`${project.link.label} for ${project.title}`}>
            {project.link.label}
          </a>
        )}
      </div>
    </article>
  );
}
