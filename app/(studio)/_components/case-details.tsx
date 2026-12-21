export default function CaseDetails({ heading, details }: {
  heading: string;
  details: readonly (readonly [string, string])[];
}) {
  return (
    <details className="studio-work case-details">
      <summary>{heading}</summary>
      <div className="case-list">
        {details.map(([title, text]) => (
          <section key={title}>
            <h2>{title}</h2>
            <p>{text}</p>
          </section>
        ))}
      </div>
    </details>
  );
}
