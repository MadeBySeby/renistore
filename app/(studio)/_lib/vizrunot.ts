import type { Project } from "./projects";

export const vizrunot = {
  id: "vizrunot",
  title: "Vizrunot.ge",
  category: "webMobile",
  highlight: { en: "Now on the App Store", ka: "უკვე App Store-შია" },
  appStore: "https://apps.apple.com/app/vizrunot/id6853055856",
  description: {
    en: "A place for neighbours to care for street animals together. I built the website, iOS app and backend, including a private group chat for each animal.",
    ka: "ვიზრუნოთ მეზობლებს ქუჩის ცხოველებზე ერთად ზრუნვაში ეხმარება. შევქმენი ვებსაიტი, iOS აპი და სერვერული ნაწილი. თითოეული ცხოველის მომვლელებს საკუთარი დახურული ჩატი აქვთ.",
  },
  skills: ["Next.js", "React Native", "Expo", "TypeScript", "Supabase Realtime", "WebSockets", "PostgreSQL", "Cloudflare Workers", "R2"],
  link: { page: "/portfolio/vizrunot", action: "caseStudy" },
} as const satisfies Project;

export const vizrunotCopy = {
  en: {
    visit: "Visit vizrunot.ge",
    intro: "Has anyone fed Buba today? A neighbour who stops by can log food or water, check when someone last saw him and talk to the people who look after him.",
    screens: "Vizrunot’s story feed and the group chat for Buba, a neighbourhood dog",
    timeline: "I built Vizrunot for neighbours who care for street animals in Georgia. I launched the website and published the iOS app on the App Store. I also built the database, real-time chat and photo uploads.",
    ios: "Vizrunot on iOS",
    releaseStatus: "Vizrunot is now available on the App Store. The screenshots show sample data.",
    shots: ["Requests for food, water and foster care in Tbilisi", "Neighbours planning Buba’s next meal in the group chat", "Instagram Story card asking for food for Buba"],
  },
  ka: {
    visit: "გახსენი vizrunot.ge",
    intro: "დღეს ბუბას ვინმემ აჭამა? მეზობელს შეუძლია მონიშნოს, რომ ბუბას აჭამა ან წყალი დაუტოვა, ნახოს, ბოლოს როდის შეხვდნენ მას და გაესაუბროს სხვა მომვლელებს.",
    screens: "ვიზრუნოთის ამბები და უბნის ძაღლის, ბუბას, მომვლელების ჯგუფური ჩატი",
    timeline: "„ვიზრუნოთ“ მათთვის შევქმენი, ვინც საქართველოში ქუჩის ცხოველებზე ზრუნავს. ავაწყვე ვებსაიტი და მონაცემთა ბაზა, დავამატე ჯგუფური ჩატი და ფოტოების ატვირთვის ფუნქცია. iOS აპი App Store-ში გამოვაქვეყნე.",
    ios: "ვიზრუნოთ iOS-ზე",
    releaseStatus: "„ვიზრუნოთ“ უკვე ხელმისაწვდომია App Store-ში. სურათებზე ნაჩვენებია საცდელი მონაცემები.",
    shots: ["დახმარების გვერდი თბილისში საკვების, წყლისა და დროებითი თავშესაფრის მოთხოვნებით", "ბუბას ზრუნვის ჯგუფში მეზობლები თანხმდებიან, ვინ რას გააკეთებს", "ბუბასთვის საკვების თხოვნის ბარათი Instagram-ის სთორისთვის"],
  },
};
