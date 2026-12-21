import type { ReactNode } from "react";

export default function CaseDetails({ heading, details, children }: {
  heading: string;
  details: readonly (readonly [string, string])[];
  children?: ReactNode;
}) {
  return (
    <section className="studio-work case-work">
      <h2>{heading}</h2>
      <div className="case-list">
        {details.map(([title, text]) => (
          <section key={title}>
            <h3>{title}</h3>
            <p>{text}</p>
          </section>
        ))}
        {children}
      </div>
    </section>
  );
}
