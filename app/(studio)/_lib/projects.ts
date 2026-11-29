export type Project = {
  id: string;
  title: string;
  category: string;
  description: string;
  image: { width: number; height: number; alt: string };
  href: string;
  action: string;
};

export const projects: readonly Project[] = [
  {
    id: "renistore",
    title: "Renistore",
    category: "E-commerce",
    description: "A bilingual streetwear store with a product catalog, checkout, and an admin dashboard.",
    image: { width: 1120, height: 650, alt: "Renistore’s dark streetwear storefront" },
    href: "https://madebyseby.com/projects/renistore/en",
    action: "Visit store",
  },
  {
    id: "setflow",
    title: "SetFlow",
    category: "Mobile app",
    description: "A guided workout planner that builds a routine around your goals and the equipment you have.",
    image: { width: 322, height: 700, alt: "SetFlow’s mobile workout screen" },
    href: "https://github.com/MadeBySeby/SetFlow",
    action: "View source",
  },
  {
    id: "jokastic",
    title: "Jokastic",
    category: "Web app",
    description: "A scorekeeper for the Georgian card game Joker that works out bonuses and penalties for you.",
    image: { width: 720, height: 560, alt: "The Jokastic game setup screen" },
    href: "https://jokastic.netlify.app/",
    action: "Open app",
  },
  {
    id: "chefseby",
    title: "ChefSeby",
    category: "Web app",
    description: "A recipe generator that starts with the ingredients you already have.",
    image: { width: 720, height: 560, alt: "The ChefSeby ingredient entry screen" },
    href: "https://chefseby.netlify.app/",
    action: "Open app",
  },
];
