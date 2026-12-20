import type { Localized, StudioPath } from "./locales";
import { vizrunot } from "./vizrunot";
import { studioCopy } from "./studio-copy";

export type Project = {
  id: string;
  title: string;
  category: keyof typeof studioCopy.en.types;
  current?: "work" | "collaboration";
  description: Localized;
  skills?: readonly string[];
  image?: { width: number; height: number; alt: Localized };
  link?: {
    action: keyof typeof studioCopy.en.actions;
  } & ({ href: string | Localized } | { page: StudioPath });
};

export const projects: readonly Project[] = [
  vizrunot,
  {
    id: "terminal",
    title: "Terminal",
    category: "terminal",
    current: "work",
    description: {
      en: "SpaceCargo’s self-service parcel terminal. I work on the customer pickup experience, staff workflows, and live parcel status updates.",
      ka: "SpaceCargo-ს ამანათების თვითმომსახურების ტერმინალი. ვმუშაობ ამანათის მიღების პროცესზე, თანამშრომლების სამუშაო ფუნქციებსა და სტატუსების რეალურ დროში განახლებაზე.",
    },
    skills: ["React Native", "Expo", "TypeScript", "Socket.IO"],
    image: { width: 1920, height: 1280, alt: { en: "SpaceCargo Terminal’s client screen with code entry, QR sign-in, and operator support", ka: "SpaceCargo-ს ტერმინალის მომხმარებლის ეკრანი კოდის შესაყვანად, QR-ით ავტორიზაციისთვის და ოპერატორთან დასაკავშირებლად" } },
    link: { page: "/portfolio/terminal", action: "terminalScreens" },
  },
  {
    id: "spy",
    title: "Spy",
    category: "mobileGame",
    description: {
      en: "A Georgian and English pass-and-play party game. Read your secret card, answer carefully, and figure out who the spy is.",
      ka: "ქართულ-ინგლისური წვეულების თამაში ერთი ტელეფონით. ნახე შენი ფარული ბარათი, ფრთხილად უპასუხე კითხვებს და გამოიცანი, ვინ არის ჯაშუში.",
    },
    skills: ["React Native", "Expo", "TypeScript"],
    image: { width: 912, height: 600, alt: { en: "Spy artwork with six suspect cards", ka: "Spy-ის ილუსტრაცია ექვსი საეჭვო პერსონაჟის ბარათით" } },
    link: { href: "https://apps.apple.com/app/spy-georgian-party-game/id6794738958", action: "appStore" },
  },
  {
    id: "renistore",
    title: "ReniStore",
    category: "store",
    description: {
      en: "A bilingual streetwear store with a catalog, checkout, an admin dashboard, and AI price estimates.",
      ka: "ქუჩის სტილის ტანსაცმლის ორენოვანი მაღაზია კატალოგით, შეკვეთის გაფორმებით, მართვის პანელითა და ფასის AI შეფასებით.",
    },
    skills: ["Next.js", "TypeScript", "Supabase"],
    image: { width: 1120, height: 650, alt: { en: "ReniStore’s dark storefront", ka: "ReniStore-ის მაღაზიის მთავარი გვერდი" } },
    link: {
      href: { en: "https://madebyseby.com/projects/renistore/en", ka: "https://madebyseby.com/projects/renistore/ka" },
      action: "store",
    },
  },
  {
    id: "warehouse-pda",
    title: "Warehouse PDA",
    category: "mobile",
    current: "work",
    description: {
      en: "An iOS app for SpaceCargo warehouse staff to scan parcels and track where they’re stored.",
      ka: "iOS აპი SpaceCargo-ს საწყობის თანამშრომლებისთვის, რომლითაც ამანათებს ასკანერებენ და მათ ადგილმდებარეობას ამოწმებენ.",
    },
    skills: ["React Native", "Expo", "REST APIs"],
    image: { width: 420, height: 843, alt: { en: "Warehouse PDA’s parcel and shelf scanning screen", ka: "ამანათისა და თაროს სკანირების ეკრანი" } },
    link: { href: "https://apps.apple.com/app/warehouse-pda/id6785885110", action: "appStore" },
  },
  {
    id: "artwear",
    title: "Artwear",
    category: "store",
    description: { en: studioCopy.en.artwear, ka: studioCopy.ka.artwear },
    skills: ["Node.js", "Image generation APIs"],
    image: {
      width: 1280,
      height: 800,
      alt: {
        en: "Artwear’s T-shirt designer with a shirt preview, artwork library, and AI image prompt",
        ka: "Artwear-ის მაისურის დიზაინერი მაისურის მაკეტით, დიზაინების ბიბლიოთეკითა და AI სურათის შესაქმნელი ველით",
      },
    },
    link: { href: "https://artwear.ge/", action: "store" },
  },
  {
    id: "setflow",
    title: "SetFlow",
    category: "mobile",
    description: {
      en: "A fitness app with workout plans, an exercise library, and animated exercise guides.",
      ka: "ფიტნეს აპი სავარჯიშო გეგმებით, ვარჯიშების კატალოგითა და ანიმაციური ინსტრუქციებით.",
    },
    skills: ["React Native", "Expo", "REST APIs"],
    image: { width: 322, height: 700, alt: { en: "SetFlow’s mobile workout screen", ka: "SetFlow-ის ვარჯიშის ეკრანი" } },
    link: { href: "https://apps.apple.com/app/setflow-fitness/id6758101767", action: "appStore" },
  },
  {
    id: "lari",
    title: "Lari",
    category: "mobile",
    description: {
      en: "An iOS currency converter that uses up-to-date exchange rates to convert Georgian lari and other currencies.",
      ka: "ვალუტის კონვერტერი iOS-ისთვის, რომელიც განახლებული კურსებით ლარსა და სხვა ვალუტებს შორის თანხას გადაანგარიშებს.",
    },
    skills: ["React Native", "Expo", "REST APIs"],
    image: { width: 420, height: 909, alt: { en: "Lari’s currency converter screen", ka: "Lari-ის ვალუტის კონვერტაციის ეკრანი" } },
    link: { href: "https://apps.apple.com/app/lari-gel-convertor/id6759205626", action: "appStore" },
  },
  {
    id: "mafia",
    title: "Mafia",
    category: "mobileGame",
    description: {
      en: "A companion for the social deduction game that deals secret roles and uses a voice host to guide the table.",
      ka: "Mafia-ს დამხმარე აპი, რომელიც მოთამაშეებს ფარულ როლებს ურიგებს და თამაშს ხმოვანი წამყვანით უძღვება.",
    },
    skills: ["React Native", "Expo Router", "TypeScript", "Expo Audio", "Zustand"],
    image: { width: 912, height: 600, alt: { en: "Three illustrated secret role cards from Mafia", ka: "Mafia-ს სამი ილუსტრირებული როლის ბარათი" } },
    link: { page: "/portfolio/mafia", action: "screenshots" },
  },
  {
    id: "shavi",
    title: "Shavi Projects",
    category: "slot",
    current: "collaboration",
    description: {
      en: "An ongoing, occasional collaboration with Shavi’s development team on slot games and interactive game features.",
      ka: "პერიოდულად ვთანამშრომლობ Shavi-ის დეველოპერების გუნდთან სლოტ თამაშებსა და თამაშების ინტერაქტიულ ფუნქციებზე.",
    },
    skills: ["TypeScript", "PixiJS", "Spine 2D"],
    link: { href: "https://stake.com/casino/group/shavi", action: "studio" },
  },
  {
    id: "aviator",
    title: "Aviator Clone",
    category: "webGame",
    description: {
      en: "A visual engine prototype using PixiJS and GSAP for flight animations and Socket.IO for real-time state updates.",
      ka: "ვიზუალური ძრავის პროტოტიპი, რომელიც ფრენის ანიმაციისთვის PixiJS-სა და GSAP-ს, ხოლო მდგომარეობის რეალურ დროში განახლებისთვის Socket.IO-ს იყენებს.",
    },
    skills: ["PixiJS", "GSAP", "Socket.IO"],
    link: { href: "https://github.com/MadeBySeby/aviatorClone", action: "source" },
  },
  {
    id: "jokastic",
    title: "Jokastic",
    category: "web",
    description: {
      en: "A scorekeeper for the Georgian card game Joker that calculates bonuses and penalties and saves your progress.",
      ka: "ქართული ბანქოს თამაში ჯოკერის ქულების მთვლელი, რომელიც ბონუსებსა და ჯარიმებს ითვლის და შედეგებს ინახავს.",
    },
    skills: ["React", "Material UI"],
    image: { width: 720, height: 560, alt: { en: "The Jokastic game setup screen", ka: "Jokastic-ში თამაშის მომზადების ეკრანი" } },
    link: { href: "https://jokastic.netlify.app/", action: "app" },
  },
  {
    id: "chefseby",
    title: "ChefSeby",
    category: "web",
    description: {
      en: "A recipe generator that starts with the ingredients you already have.",
      ka: "რეცეპტების გენერატორი, რომელიც უკვე არსებული ინგრედიენტებით კერძებს გთავაზობს.",
    },
    image: { width: 720, height: 560, alt: { en: "The ChefSeby ingredient entry screen", ka: "ChefSeby-ში ინგრედიენტების შეყვანის ეკრანი" } },
    link: { href: "https://chefseby.netlify.app/", action: "app" },
  },
  {
    id: "van-life",
    title: "Van Life",
    category: "webDemo",
    description: {
      en: "A van-rental demo with a filterable catalog, van details, and a dashboard for hosts.",
      ka: "ფურგონების გაქირავების დემო ფილტრებადი კატალოგით, ფურგონების დეტალებითა და მფლობელების მართვის პანელით.",
    },
    skills: ["React", "React Router"],
    image: { width: 912, height: 600, alt: { en: "Van Life’s catalog and rental filters", ka: "Van Life-ის ფურგონების კატალოგი და ფილტრები" } },
    link: { href: "https://vanlifebyseby.netlify.app/", action: "demo" },
  },
  {
    id: "guesser",
    title: "Guesser",
    category: "webGame",
    description: { en: "A word game where you guess letters before running out of attempts.", ka: "სიტყვების თამაში, სადაც ასოები ცდების ამოწურვამდე უნდა გამოიცნო." },
    skills: ["React", "Tailwind CSS"],
    link: { href: "https://guesserbyseby.netlify.app/", action: "demo" },
  },
  {
    id: "tenzies",
    title: "Tenzies",
    category: "webGame",
    description: { en: "A browser dice game where you hold matching dice and roll the rest until all ten match.", ka: "ბრაუზერში სათამაშო კამათლის თამაში: დაიტოვე ერთნაირი კამათლები და დანარჩენი იქამდე გააგორე, სანამ ათივე დაემთხვევა." },
    skills: ["React"],
    link: { href: "https://tenziesbyseby.netlify.app/", action: "demo" },
  },
];

export const currentProjects = projects.filter((project) => project.current);
const remainingProjects = projects.filter((project) => !project.current);
export const selectedProjects = remainingProjects.slice(0, 3);
export const otherProjects = remainingProjects.slice(selectedProjects.length);
