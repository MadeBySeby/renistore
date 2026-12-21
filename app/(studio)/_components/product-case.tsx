import Image from "next/image";
import Link from "next/link";
import { FiArrowLeft, FiArrowUpRight } from "react-icons/fi";
import { studioPath, type Locale } from "../_lib/locales";
import { studioCopy } from "../_lib/studio-copy";
import { getProject } from "../_lib/projects";
import { caseCopy } from "../_lib/case-copy";
import CaseDetails from "./case-details";
import SkillList from "./skill-list";
import SpyWalkthrough from "./spy-walkthrough";

export default function ProductCase({ locale, id }: { locale: Locale; id: "spy" | "renistore" }) {
  const project = getProject(id);
  const copy = studioCopy[locale];
  const story = id === "spy" ? caseCopy[locale].spy : caseCopy[locale].store;
  const intro = (
    <>
      {project.highlight && <strong className="project-highlight">{project.highlight[locale]}</strong>}
      <h1>{project.title}</h1>
      <p>{story.intro}</p>
      <a className="studio-button" href={project.appStore ?? project.storefront?.[locale]}>
        {project.appStore ? copy.actions.appStore : copy.actions.store} <FiArrowUpRight aria-hidden="true" />
      </a>
    </>
  );

  return (
    <div className="studio-wrap">
      <Link className="case-back" href={studioPath(locale, "/portfolio") + "#" + id}>
        <FiArrowLeft aria-hidden="true" /> {copy.backToPortfolio}
      </Link>
      {id === "spy" ? (
        <SpyWalkthrough locale={locale}>{intro}</SpyWalkthrough>
      ) : (
        <header className="studio-hero case-intro">
          <div>{intro}</div>
          {project.image && (
            <a className="store-preview" href="/studio-assets/renistore.webp" target="_blank" rel="noopener noreferrer">
              <Image src="/studio-assets/renistore.webp" width={project.image.width} height={project.image.height}
                alt={project.image.alt[locale]} unoptimized loading="eager" />
            </a>
          )}
        </header>
      )}
      <CaseDetails heading={copy.howItWorks} details={story.details}>
        {project.skills && <SkillList skills={project.skills} />}
      </CaseDetails>
    </div>
  );
}
