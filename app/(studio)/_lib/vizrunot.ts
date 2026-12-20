import type { Project } from "./projects";

export const vizrunot = {
  id: "vizrunot",
  title: "Vizrunot.ge",
  category: "webMobile",
  current: "work",
  description: {
    en: "A place for neighbours to care for street animals together. I built the website, iOS app and backend, including a private group chat for each animal.",
    ka: "ვიზრუნოთ მეზობლებს ქუჩის ცხოველებზე ერთად ზრუნვაში ეხმარება. შევქმენი ვებსაიტი, iOS აპი და სერვერული ნაწილი. თითოეული ცხოველის მომვლელებს საკუთარი დახურული ჩატი აქვთ.",
  },
  skills: ["Next.js", "React Native", "TypeScript", "WebSockets", "Supabase", "Cloudflare"],
  link: { page: "/portfolio/vizrunot", action: "caseStudy" },
} as const satisfies Project;

export const vizrunotCopy = {
  en: {
    latest: "Latest project",
    visit: "Visit vizrunot.ge",
    intro: "Has anyone fed Buba today? A neighbour who stops by can log food or water, check when someone last saw him and talk to the people who look after him.",
    screens: "Vizrunot’s story feed and the group chat for Buba, a neighbourhood dog",
    timeline: "I’m building Vizrunot for neighbours who look after street animals in Georgia. I designed the web and iOS apps, built the database and added real-time chat and photo uploads.",
    decisions: "How I built it",
    details: [
      {
        title: "One care history",
        text: "I built the website in Next.js and the iOS app in React Native with Expo. Both use the same TypeScript rules for care records. Seeing Buba, feeding him and leaving water are three separate actions, so a sighting never changes his last feeding time.",
      },
      {
        title: "Private chat",
        text: "On the web, a Supabase Realtime WebSocket tells the browser when a chat changes. The browser then requests the latest messages. PostgreSQL checks group membership on each read, including after a lost connection. Message text stays out of the notification.",
      },
      {
        title: "Photo privacy",
        text: "A photo can give away an animal’s location through its GPS tags. I built a Cloudflare Worker that re-encodes uploads, strips metadata and checks access before serving photos from a private R2 bucket.",
      },
    ],
    ios: "Vizrunot on iOS",
    testing: "The iPhone app is in TestFlight. These screens use sample animals to show the feed, district map and care history.",
    shots: ["Buba in the animal feed", "Animals on the district map", "Food, water and sightings on Buba’s profile"],
  },
  ka: {
    latest: "ახალი პროექტი",
    visit: "გახსენი vizrunot.ge",
    intro: "დღეს ბუბას ვინმემ აჭამა? მეზობელს შეუძლია მონიშნოს, რომ ბუბას აჭამა ან წყალი დაუტოვა, ნახოს, ბოლოს როდის შეხვდნენ მას და გაესაუბროს სხვა მომვლელებს.",
    screens: "ვიზრუნოთის ამბები და უბნის ძაღლის, ბუბას, მომვლელების ჯგუფური ჩატი",
    timeline: "ვქმნი პლატფორმას მათთვის, ვინც საქართველოში ქუჩის ცხოველებზე ზრუნავს. დავაპროექტე ვებსაიტი და iOS აპი, ავაწყვე მონაცემთა ბაზა და დავამატე ჩატი და ფოტოების ატვირთვის ფუნქცია.",
    decisions: "როგორ ავაწყვე პროექტი",
    details: [
      {
        title: "ზრუნვის საერთო ისტორია",
        text: "ვებსაიტი Next.js-ით ავაწყვე, iOS აპი კი React Native-ითა და Expo-თი. ორივე იყენებს TypeScript-ში დაწერილ საერთო წესებს. ბუბას ნახვა, კვება და წყლის დატოვება ცალ-ცალკე აღირიცხება. მხოლოდ ნახვის მონიშვნა ბოლო კვების დროს არ ცვლის.",
      },
      {
        title: "დახურული ჩატი",
        text: "ვებსაიტზე Supabase Realtime ბრაუზერს WebSocket-ით ატყობინებს, რომ ჩატში სიახლეა. ბრაუზერი შეტყობინებებს ცალკე ითხოვს. ყოველი მოთხოვნისას, მათ შორის კავშირის აღდგენის შემდეგაც, PostgreSQL ამოწმებს ჯგუფის წევრობას. შეტყობინების ტექსტი სიგნალს არ მოჰყვება.",
      },
      {
        title: "ფოტოები და პირადი მონაცემები",
        text: "ფოტოს GPS მონაცემებმა შეიძლება ცხოველის ადგილსამყოფელი გაამჟღავნოს. ამიტომ Cloudflare Worker ატვირთულ ფოტოს თავიდან აკოდირებს, მეტამონაცემებს შლის და R2-ის დახურული საცავიდან ფოტოს გაცემამდე წვდომის უფლებას ამოწმებს.",
      },
    ],
    ios: "ვიზრუნოთ iOS-ზე",
    testing: "iPhone-ის აპი TestFlight-ში გადის ტესტირებას. ეკრანებზე სანიმუშო მონაცემებით ჩანს ამბები, უბნის რუკა და ზრუნვის ისტორია.",
    shots: ["ბუბა ამბების გვერდზე", "ცხოველები უბნის რუკაზე", "კვება, წყალი და ნახვები ბუბას პროფილზე"],
  },
};
