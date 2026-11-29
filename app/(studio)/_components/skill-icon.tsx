import { FaGamepad } from "react-icons/fa6";
import { SiNextdotjs, SiNodedotjs, SiReact } from "react-icons/si";

const icons = {
  mobile: SiReact,
  web: SiNextdotjs,
  backend: SiNodedotjs,
  games: FaGamepad,
};

export default function SkillIcon({ kind }: { kind: keyof typeof icons }) {
  const Icon = icons[kind];
  return <Icon size={32} aria-hidden="true" focusable="false" />;
}
