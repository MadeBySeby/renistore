export type Project = {
  id: string;
  title: string;
  category: string;
  status?: string;
  description: string;
  image: { width: number; height: number; alt: string };
  link?: { href: string; label: string };
};

export const projects: readonly Project[] = [
  {
    id: "renistore",
    title: "Renistore",
    category: "E-commerce",
    description: "A bilingual streetwear store with a product catalog, checkout, and an admin dashboard.",
    image: { width: 1120, height: 650, alt: "Renistore’s dark streetwear storefront" },
    link: { href: "https://madebyseby.com/projects/renistore/en", label: "Visit store" },
  },
  {
    id: "spy",
    title: "Spy",
    category: "Mobile game",
    description: "A Georgian and English pass-and-play party game. Read your secret card, answer carefully, and figure out who the spy is.",
    image: { width: 912, height: 600, alt: "Spy artwork with six suspect cards, including one marked with a question mark" },
    link: { href: "https://apps.apple.com/app/spy-georgian-party-game/id6794738958", label: "View on the App Store" },
  },
  {
    id: "warehouse-pda",
    title: "Warehouse PDA",
    category: "Mobile app",
    description: "An iOS app for Space Cargo warehouse staff to scan parcels and track where they’re stored.",
    image: { width: 420, height: 843, alt: "Warehouse PDA’s parcel and shelf scanning screen" },
    link: { href: "https://apps.apple.com/app/warehouse-pda/id6785885110", label: "View on the App Store" },
  },
  {
    id: "setflow",
    title: "SetFlow",
    category: "Mobile app",
    description: "A guided workout planner that builds a routine around your goals and the equipment you have.",
    image: { width: 322, height: 700, alt: "SetFlow’s mobile workout screen" },
    link: { href: "https://github.com/MadeBySeby/SetFlow", label: "View source" },
  },
  {
    id: "mafia",
    title: "Mafia",
    category: "Mobile game",
    status: "In development",
    description: "A companion for the social deduction game that deals secret roles and uses a voice host to guide the table.",
    image: { width: 912, height: 600, alt: "Three illustrated secret role cards from Mafia" },
  },
  {
    id: "jokastic",
    title: "Jokastic",
    category: "Web app",
    description: "A scorekeeper for the Georgian card game Joker that works out bonuses and penalties for you.",
    image: { width: 720, height: 560, alt: "The Jokastic game setup screen" },
    link: { href: "https://jokastic.netlify.app/", label: "Open app" },
  },
  {
    id: "chefseby",
    title: "ChefSeby",
    category: "Web app",
    description: "A recipe generator that starts with the ingredients you already have.",
    image: { width: 720, height: 560, alt: "The ChefSeby ingredient entry screen" },
    link: { href: "https://chefseby.netlify.app/", label: "Open app" },
  },
  {
    id: "van-life",
    title: "Van Life",
    category: "Web demo",
    description: "A van-rental demo with a filterable catalog, van details, and a dashboard for hosts.",
    image: { width: 912, height: 600, alt: "Van Life’s van catalog and rental filters" },
    link: { href: "https://vanlifebyseby.netlify.app/", label: "Open demo" },
  },
];
