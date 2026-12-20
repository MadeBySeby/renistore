import type { Project } from "./projects";

export const setflow = {
  id: "setflow",
  title: "SetFlow",
  category: "mobile",
  description: {
    en: "I built a bilingual workout planner with Supabase sign-in. AI picks exercises to match your schedule and equipment, and the app can build a plan offline too.",
    ka: "შევქმენი ვარჯიშის ორენოვანი აპი Supabase ავტორიზაციით. AI ვარჯიშებს შენი განრიგისა და ინვენტარის მიხედვით არჩევს. გეგმის შედგენა ინტერნეტის გარეშეც შეგიძლია.",
  },
  skills: ["React Native", "Expo", "Supabase Auth", "Edge Functions", "Gemini API", "OpenAI API"],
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
    decisions: "How I built it",
    details: [
      {
        title: "Sign in or start as a guest",
        text: "I used Supabase Auth for Apple, Google and email sign-in. Guests can create a plan on their phone and bring it into their account later. The active plan syncs across devices. Workout history and custom routines stay on the device.",
      },
      {
        title: "Give the AI a shortlist",
        text: "A Supabase Edge Function checks the session and filters the exercise library by equipment and experience level. It asks Gemini to pick an exercise for each part of the workout. SetFlow checks every returned ID against the shortlist before it builds the schedule.",
      },
      {
        title: "Keep planning when the API is unavailable",
        text: "If Gemini hits a rate limit, the function can call OpenAI after checking the spending limit. If the phone is offline or the response fails validation, the app uses the same selection rules to build the plan locally.",
      },
    ],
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
    decisions: "როგორ ავაწყვე აპი",
    details: [
      {
        title: "ანგარიშით ან სტუმრის რეჟიმში",
        text: "Supabase Auth-ის დახმარებით მომხმარებელს შეუძლია შევიდეს Apple-ით, Google-ით ან ელფოსტით. სტუმრის რეჟიმში შედგენილი გეგმა მოგვიანებით ანგარიშზე გადააქვს. აქტიური გეგმა მოწყობილობებს შორის სინქრონდება, ვარჯიშის ისტორია და ხელით შექმნილი პროგრამები კი ტელეფონში რჩება.",
      },
      {
        title: "როგორ ირჩევს AI ვარჯიშებს",
        text: "Supabase Edge Function ამოწმებს სესიას და ინვენტარისა და გამოცდილების მიხედვით ფილტრავს ვარჯიშებს. Gemini მიღებული სიიდან პროგრამის თითოეული ნაწილისთვის ერთ ვარჯიშს ირჩევს. გეგმის შედგენამდე SetFlow ამოწმებს, იყო თუ არა თითოეული არჩევანი შესაბამის სიაში.",
      },
      {
        title: "როცა API მიუწვდომელია",
        text: "თუ Gemini-ის მოთხოვნების ლიმიტი ამოიწურა, ფუნქცია ამოწმებს დარჩენილ ბიუჯეტს და საკმარისი თანხის შემთხვევაში OpenAI-ს მიმართავს. თუ ინტერნეტი არ არის ან პასუხი შემოწმებას ვერ გადის, აპი იმავე წესებით გეგმას ტელეფონშივე ადგენს.",
      },
    ],
  },
};
