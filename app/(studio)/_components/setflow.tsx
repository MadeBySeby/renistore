import Link from "next/link";
import { FiArrowLeft, FiArrowUpRight } from "react-icons/fi";
import { studioPath, type Locale } from "../_lib/locales";
import { setflow, setflowCopy } from "../_lib/setflow";
import { studioCopy } from "../_lib/studio-copy";
import SetFlowCompare from "./setflow-compare";
import SkillList from "./skill-list";

export default function SetFlowCase({ locale }: { locale: Locale }) {
  const copy = setflowCopy[locale];
  const studio = studioCopy[locale];

  return (
    <div className="studio-wrap">
      <Link className="case-back" href={studioPath(locale, "/portfolio") + "#setflow"}>
        <FiArrowLeft aria-hidden="true" /> {studio.backToPortfolio}
      </Link>
      <SetFlowCompare locale={locale}>
        <h1>{setflow.title}</h1>
        <p>{copy.intro}</p>
        <a className="studio-button" href={setflow.appStore}>
          {studio.actions.appStore} <FiArrowUpRight aria-hidden="true" />
        </a>
      </SetFlowCompare>
      <section className="studio-work case-work">
        <h2>{copy.decisions}</h2>
        <div className="case-list">
          {copy.details.map(({ title, text }) => (
            <section key={title}>
              <h3>{title}</h3>
              <p>{text}</p>
            </section>
          ))}
          <SkillList skills={setflow.skills} />
        </div>
      </section>
    </div>
  );
}
