import type { Project } from "./projects";

export const setflow = {
  id: "setflow",
  title: "SetFlow",
  category: "mobile",
  description: {
    en: "I built a bilingual workout planner with Supabase sign-in. AI picks exercises to match your schedule and equipment, and the app can build a plan offline too.",
    ka: "SetFlow-ში ვარჯიშის გეგმის შედგენა ქართულად და ინგლისურად შეგიძლია. AI ვარჯიშებს შენი განრიგისა და ინვენტარის მიხედვით არჩევს. აპი ინტერნეტის გარეშეც მუშაობს.",
  },
  skills: ["React Native", "Expo", "TypeScript", "Supabase Auth", "Edge Functions", "Gemini API", "OpenAI API"],
  link: { page: "/portfolio/setflow", action: "caseStudy" },
  appStore: "https://apps.apple.com/app/setflow-fitness/id6758101767",
} as const satisfies Project;

export const setflowCopy = {
  en: {
    intro: "I built SetFlow in React Native with Supabase sign-in. Its AI planner picks exercises for your schedule and equipment. As you complete sets, the app adjusts your targets over four to eight weeks.",
    timeline: "I built and published SetFlow in English and Georgian. I added Supabase sign-in, cross-device plan sync and AI workout planning. The on-device planner also works offline.",
    signIn: "SetFlow sign-in with Apple, Google, email and a guest option",
    compare: "Compare sample plans",
    prompt: "I gave the offline planner the same six-week schedule each time. Switch equipment to see how Monday’s workout changes.",
    examples: {
      body: { label: "No equipment", result: "Wall push-ups · 2 sets of 8 reps" },
      db: { label: "Dumbbells", result: "Dumbbell floor press · 2 sets of 8 reps" },
      bench: { label: "Dumbbells + bench", result: "Dumbbell bench press · 2 sets of 8 reps" },
    },
    plan: "First workout in SetFlow’s offline planner",
  },
  ka: {
    intro: "SetFlow React Native-ით ავაწყვე და Supabase ავტორიზაცია დავამატე. AI შენი განრიგისა და ინვენტარის მიხედვით არჩევს ვარჯიშებს. გეგმა ოთხიდან რვა კვირამდე გრძელდება და დატვირთვა შესრულებული სერიების მიხედვით იცვლება.",
    timeline: "SetFlow ქართულ და ინგლისურ ენებზე შევქმენი და App Store-ში გამოვაქვეყნე. დავამატე Supabase ავტორიზაცია, გეგმის სინქრონიზაცია მოწყობილობებს შორის და AI-ით ვარჯიშების შერჩევა. ინტერნეტის გარეშე გეგმას თავად აპი ადგენს.",
    signIn: "SetFlow-ში შესვლა Apple-ით, Google-ით, ელფოსტით ან სტუმრის რეჟიმში",
    compare: "შეადარე გეგმები",
    prompt: "სამივე გეგმა აპმა ინტერნეტის გარეშე შეადგინა. განრიგი ერთია, ინვენტარი კი განსხვავდება. შეადარე პირველი ვარჯიში.",
    examples: {
      body: { label: "ინვენტარის გარეშე", result: "აზიდვა კედელზე · 2 სერია, 8 გამეორება" },
      db: { label: "ჰანტელები", result: "ჰანტელებით წოლჭიმი იატაკზე · 2 სერია, 8 გამეორება" },
      bench: { label: "ჰანტელები და სკამი", result: "ჰანტელების აწევა სკამზე წოლით · 2 სერია, 8 გამეორება" },
    },
    plan: "პირველი ვარჯიში SetFlow-ის მიერ ინტერნეტის გარეშე შედგენილ გეგმაში",
  },
};
