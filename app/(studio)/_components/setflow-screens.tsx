import Image from "next/image";
import type { Locale } from "../_lib/locales";
import { setflowCopy } from "../_lib/setflow";

export type Equipment = keyof typeof setflowCopy.en.examples;

export default function SetFlowScreens({
  locale, equipment = "db", eager = false, enlarge = false,
}: {
  locale: Locale;
  equipment?: Equipment;
  eager?: boolean;
  enlarge?: boolean;
}) {
  const copy = setflowCopy[locale];
  const screens = [
    { id: "login", alt: copy.signIn },
    { id: equipment, alt: `${copy.plan} · ${copy.examples[equipment].label}` },
  ];
  return (
    <div className="studio-screens setflow-screens">
      {screens.map(({ id, alt }) => {
        const preview = !enlarge && (id === "login" || id === "db");
        const src = `/studio-assets/${preview ? "previews" : "setflow"}/${locale}-${id}.webp`;
        const image = <Image src={src} alt={alt} width={804} height={1748} unoptimized loading={eager ? "eager" : "lazy"} />;
        return (
          <div className="studio-phone" key={id === "login" ? "login" : "plan"}>
            {enlarge ? <a href={src} target="_blank" rel="noopener noreferrer">{image}</a> : image}
          </div>
        );
      })}
    </div>
  );
}
