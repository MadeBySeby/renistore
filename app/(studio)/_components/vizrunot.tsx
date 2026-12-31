import Image from "next/image";
import Link from "next/link";
import { FiArrowLeft, FiArrowUpRight } from "react-icons/fi";
import { studioPath, type Locale } from "../_lib/locales";
import { studioCopy } from "../_lib/studio-copy";
import { vizrunot, vizrunotCopy } from "../_lib/vizrunot";
import { ProjectSkills } from "./skill-list";

type Props = { locale: Locale };

export function VizrunotScreens({ locale, eager = false, fullSize = false }: Props & { eager?: boolean; fullSize?: boolean }) {
  return (
    <div className="studio-screens" role="img" aria-label={vizrunotCopy[locale].screens}>
      {["feed", "chat"].map((screen) => (
        <div className="studio-phone" key={screen}>
          <Image
            src={`/studio-assets/${fullSize ? "vizrunot" : "previews"}/${screen}.webp`}
            width={780}
            height={1688}
            alt=""
            unoptimized
            loading={eager ? "eager" : "lazy"}
          />
        </div>
      ))}
    </div>
  );
}

export function VizrunotSpotlight({ locale }: Props) {
  return (
    <Link prefetch className="studio-spotlight" href={studioPath(locale, vizrunot.link.page)}>
      <VizrunotScreens locale={locale} eager />
      <div className="spotlight-label">
        <Image src="/studio-assets/vizrunot/icon.svg" width={44} height={44} alt="" unoptimized />
        <div>
          <span>{vizrunot.highlight[locale]}</span>
          <strong>{vizrunot.title}</strong>
        </div>
        <FiArrowUpRight aria-hidden="true" />
      </div>
    </Link>
  );
}

export function VizrunotCase({ locale }: Props) {
  const copy = vizrunotCopy[locale];
  return (
    <div className="studio-wrap">
      <Link className="case-back" href={studioPath(locale, "/portfolio") + "#vizrunot"}>
        <FiArrowLeft aria-hidden="true" /> {studioCopy[locale].backToPortfolio}
      </Link>
      <header className="studio-hero case-intro">
        <div>
          <h1>{vizrunot.title}</h1>
          <p>{copy.intro}</p>
          <p>{vizrunot.description[locale]}</p>
          <div className="studio-about-links">
            <a className="studio-button" href={vizrunot.appStore}>
              {studioCopy[locale].actions.appStore} <FiArrowUpRight aria-hidden="true" />
            </a>
            <a className="studio-link" href="https://vizrunot.ge/">{copy.visit}</a>
          </div>
        </div>
        <VizrunotScreens locale={locale} eager fullSize />
      </header>
      <ProjectSkills title={studioCopy[locale].skillsUsed} skills={vizrunot.skills} />
      <section className="studio-work case-app">
        <h2>{copy.ios}</h2>
        <p>{copy.releaseStatus}</p>
        <div className="studio-gallery">
          {[1, 2, 4].map((index, i) => (
            <figure key={index}>
              <Image src={`/studio-assets/vizrunot/ios-${index}.webp`} width={720} height={1564} alt={copy.shots[i]} unoptimized />
            </figure>
          ))}
        </div>
      </section>
    </div>
  );
}
