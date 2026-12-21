import type { Localized, StudioPath } from "./locales";
import { setflow } from "./setflow";
import { vizrunot } from "./vizrunot";
import { studioCopy } from "./studio-copy";

export type Project = {
  id: string;
  title: string;
  category: keyof typeof studioCopy.en.types;
  current?: "work" | "collaboration";
  description: Localized;
  appStore?: string;
  storefront?: Localized;
  highlight?: Localized;
  skills?: readonly string[];
  image?: { width: number; height: number; alt: Localized };
  link?: {
    action: keyof typeof studioCopy.en.actions;
  } & ({ href: string | Localized } | { page: StudioPath });
};

const professional: readonly Project[] = [
  {
    id: "terminal",
    title: "SpaceCargo",
    category: "terminal",
    current: "work",
    description: {
      en: "I build SpaceCargo’s parcel terminals, staff websites and internal systems. More than 30 employees across 6+ departments use the warehouse tools I work on.",
      ka: "SpaceCargo-ში ვქმნი ამანათების გაცემის ტერმინალებს, შიდა სისტემებსა და ვებსაიტებს. საწყობის პროგრამას სულ მცირე 6 განყოფილების 30-ზე მეტი თანამშრომელი იყენებს.",
    },
    skills: ["React Native", "Expo", "TypeScript", "Node.js", "WebSockets", "Socket.IO"],
    image: { width: 1920, height: 1280, alt: { en: "SpaceCargo Terminal’s client screen with code entry, QR sign-in, and operator support", ka: "SpaceCargo-ს ტერმინალის მომხმარებლის ეკრანი კოდის შესაყვანად, QR-ით ავტორიზაციისთვის და ოპერატორთან დასაკავშირებლად" } },
    link: { page: "/portfolio/terminal", action: "caseStudy" },
  },
  {
    id: "warehouse-pda",
    title: "Warehouse PDA",
    category: "mobile",
    current: "work",
    description: {
      en: "I work on the Android and iOS tools staff use to scan parcels, assign shelves and record transfers. Warehouse PDA is the iPhone app.",
      ka: "საწყობის თანამშრომლები Android-სა და iOS-ზე ამანათებს ასკანერებენ, თაროს უთითებენ და გადატანას აღრიცხავენ. Warehouse PDA ამ პროგრამის iPhone-ის ვერსიაა.",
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
    id: "shavi",
    title: "Shavi",
    category: "slot",
    current: "collaboration",
    description: {
      en: "I collaborate with Shavi’s team on slot games. I connect Spine character animations to game events in PixiJS, from idle loops to reactions after a win.",
      ka: "Shavi-ს გუნდთან ერთად სლოტებზე ვმუშაობ. PixiJS-ში თამაშის მოვლენებს Spine-ში შექმნილ ანიმაციებს ვუკავშირებ, მათ შორის პერსონაჟის რეაქციას მოგებაზე.",
    },
    skills: ["TypeScript", "PixiJS", "Spine 2D"],
    link: { href: "https://stake.com/casino/group/shavi", action: "studio" },
  },
];

const featured: readonly Project[] = [
  vizrunot,
  setflow,
  {
    id: "spy",
    title: "Spy",
    category: "mobileGame",
    description: {
      en: "I built three ways to play Spy in Georgian and English. Players share one phone, read their secret cards and vote on who the spy is.",
      ka: "Spy-ს სამი რეჟიმი აქვს და მისი თამაში ქართულად და ინგლისურად შეიძლება. მოთამაშეები ერთ ტელეფონზე რიგრიგობით ნახულობენ საკუთარ ბარათებს და ბოლოს კენჭისყრით ავლენენ ჯაშუშს.",
    },
    skills: ["React Native", "Expo", "TypeScript"],
    image: { width: 912, height: 600, alt: { en: "Spy artwork with six suspect cards", ka: "Spy-ის ილუსტრაცია ექვსი საეჭვო პერსონაჟის ბარათით" } },
    highlight: { en: "3,000 downloads", ka: "3 000 ჩამოტვირთვა" },
    link: { page: "/portfolio/spy", action: "caseStudy" },
    appStore: "https://apps.apple.com/app/spy-georgian-party-game/id6794738958",
  },
];

const additional: readonly Project[] = [
  {
    id: "renistore",
    title: "ReniStore",
    category: "store",
    description: {
      en: "I built a streetwear shop in Georgian and English. Shoppers can upload a photo to find a catalog match or get an estimate including shipping.",
      ka: "ReniStore-ისთვის შევქმენი ფოტოთი ძებნის ფუნქცია. მყიდველი ფოტოს ატვირთავს და ნახავს ნივთს კატალოგში ან გაიგებს, დაახლოებით რა დაუჯდება მისი ჩამოტანა.",
    },
    skills: ["Next.js", "TypeScript", "Supabase"],
    image: { width: 1120, height: 650, alt: { en: "ReniStore’s dark storefront", ka: "ReniStore-ის მაღაზიის მთავარი გვერდი" } },
    link: { page: "/portfolio/renistore", action: "caseStudy" },
    storefront: { en: "https://madebyseby.com/projects/renistore/en", ka: "https://madebyseby.com/projects/renistore/ka" },
  },
  {
    id: "lari",
    title: "Lari",
    category: "mobile",
    description: {
      en: "I published an iOS converter using National Bank of Georgia rates. It saves the last rates on the phone in case the next request fails.",
      ka: "iOS-ისთვის შექმნილი კონვერტერი ეროვნული ბანკის კურსებს იყენებს. თუ განახლება ვერ მოხერხდა, აპი ტელეფონში შენახულ ბოლო კურსებს აჩვენებს.",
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
      en: "I built a voice host for Mafia in Georgian, English and German. It deals private roles, guides each phase and saves the game between turns.",
      ka: "Mafia-სთვის შევქმენი ხმოვანი წამყვანი ქართულ, ინგლისურ და გერმანულ ენებზე. აპი ანაწილებს როლებს, მართავს თამაშის ეტაპებს და ინახავს მიმდინარე თამაშს.",
    },
    skills: ["React Native", "Expo Router", "TypeScript", "Expo Audio", "Zustand"],
    image: { width: 912, height: 600, alt: { en: "Three illustrated secret role cards from Mafia", ka: "Mafia-ს სამი ილუსტრირებული როლის ბარათი" } },
    link: { page: "/portfolio/mafia", action: "caseStudy" },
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
];

const experiments: readonly Project[] = [
  {
    id: "aviator",
    title: "Aviator · PixiJS prototype",
    category: "webGame",
    description: {
      en: "A visual engine prototype using PixiJS and GSAP for flight animations and Socket.IO for real-time state updates.",
      ka: "ვიზუალური ძრავის პროტოტიპი, რომელიც ფრენის ანიმაციისთვის PixiJS-სა და GSAP-ს, ხოლო მდგომარეობის რეალურ დროში განახლებისთვის Socket.IO-ს იყენებს.",
    },
    skills: ["PixiJS", "GSAP", "Socket.IO"],
    link: { href: "https://github.com/MadeBySeby/aviatorClone", action: "source" },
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

export const projectGroups = { professional, featured, additional, experiments };
export const projects = Object.values(projectGroups).flat();

export function getProject(id: string) {
  const project = projects.find((item) => item.id === id);
  if (!project) throw new Error(`Unknown portfolio project: ${id}`);
  return project;
}
