export default function SkillList({ skills }: { skills: readonly string[] }) {
  return (
    <ul className="studio-skill-list" role="list">
      {skills.map((skill) => <li key={skill}>{skill}</li>)}
    </ul>
  );
}
