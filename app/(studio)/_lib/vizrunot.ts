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
  skills: ["Next.js", "React Native", "Expo", "TypeScript", "Supabase Realtime", "WebSockets", "PostgreSQL", "Cloudflare Workers", "R2"],
  link: { page: "/portfolio/vizrunot", action: "caseStudy" },
} as const satisfies Project;

export const vizrunotCopy = {
  en: {
    latest: "Latest project",
    visit: "Visit vizrunot.ge",
    intro: "Has anyone fed Buba today? A neighbour who stops by can log food or water, check when someone last saw him and talk to the people who look after him.",
    screens: "Vizrunot’s story feed and the group chat for Buba, a neighbourhood dog",
    timeline: "I’m building Vizrunot for neighbours who look after street animals in Georgia. I designed the web and iOS apps, built the database and added real-time chat and photo uploads.",
    ios: "Vizrunot on iOS",
    releaseStatus: "The iOS app is under review for the App Store. I’ll add the download link here once it’s available. The screenshots show sample data.",
    shots: ["Requests for food, water and foster care in Tbilisi", "Neighbours planning Buba’s next meal in the group chat", "Instagram Story card asking for food for Buba"],
  },
  ka: {
    latest: "ახალი პროექტი",
    visit: "გახსენი vizrunot.ge",
    intro: "დღეს ბუბას ვინმემ აჭამა? მეზობელს შეუძლია მონიშნოს, რომ ბუბას აჭამა ან წყალი დაუტოვა, ნახოს, ბოლოს როდის შეხვდნენ მას და გაესაუბროს სხვა მომვლელებს.",
    screens: "ვიზრუნოთის ამბები და უბნის ძაღლის, ბუბას, მომვლელების ჯგუფური ჩატი",
    timeline: "ვქმნი პლატფორმას მათთვის, ვინც საქართველოში ქუჩის ცხოველებზე ზრუნავს. დავაპროექტე ვებსაიტი და iOS აპი, ავაწყვე მონაცემთა ბაზა და დავამატე ჩატი და ფოტოების ატვირთვის ფუნქცია.",
    ios: "ვიზრუნოთ iOS-ზე",
    releaseStatus: "Apple ახლა iOS აპს განიხილავს. როგორც კი აპი App Store-ში გამოჩნდება, ჩამოტვირთვის ბმულს აქ დავამატებ. სურათებზე ნაჩვენებია საცდელი მონაცემები.",
    shots: ["დახმარების გვერდი თბილისში საკვების, წყლისა და დროებითი თავშესაფრის მოთხოვნებით", "ბუბას ზრუნვის ჯგუფში მეზობლები თანხმდებიან, ვინ რას გააკეთებს", "ბუბასთვის საკვების თხოვნის ბარათი Instagram-ის სთორისთვის"],
  },
};
