export default function SkillList({ skills }: { skills: readonly string[] }) {
  return (
    <ul className="studio-skill-list" role="list">
      {skills.map((skill) => <li key={skill}>{skill}</li>)}
    </ul>
  );
}

export function ProjectSkills({ title, skills }: { title: string; skills: readonly string[] }) {
  return (
    <section className="studio-work case-work" id="skills" aria-labelledby="skills-title">
      <h2 id="skills-title">{title}</h2>
      <SkillList skills={skills} />
    </section>
  );
}
