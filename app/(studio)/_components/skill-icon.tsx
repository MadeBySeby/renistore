export default function SkillIcon({ kind }: { kind: "mobile" | "web" | "backend" | "games" }) {
  return (
    <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {kind === "mobile" && <><rect x="6" y="2" width="12" height="20" rx="3" /><path d="M10 5h4m-3 14h2" /></>}
      {kind === "web" && <><rect x="2" y="4" width="20" height="16" rx="2" /><path d="M2 9h20M6 6.5h.01M9 6.5h.01m0 6-2 2 2 2m6-4 2 2-2 2" /></>}
      {kind === "backend" && <><ellipse cx="12" cy="5" rx="8" ry="3" /><path d="M4 5v14c0 1.7 3.6 3 8 3s8-1.3 8-3V5M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3" /></>}
      {kind === "games" && <><path d="m8 6-3.4 1.4a2 2 0 0 0-1.2 1.5L2 17a2.6 2.6 0 0 0 4.4 2.3L9 17h6l2.6 2.3A2.6 2.6 0 0 0 22 17l-1.4-8.1a2 2 0 0 0-1.2-1.5L16 6H8Z" /><path d="M7 10v4m-2-2h4m7-1h.01m2 2h.01M12 6V3" /></>}
    </svg>
  );
}
