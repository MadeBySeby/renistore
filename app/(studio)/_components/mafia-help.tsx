import Link from "next/link";
import { studioPath, type Locale } from "../_lib/locales";
import css from "./mafia-help.module.css";

const pages = {
  en: {
    support: {
      title: "Game support",
      intro: "Play Mafia face to face with 4 to 12 people on one iPhone or iPad. No account or separate host is needed.",
      sections: [
        ["How do we start?", "Choose Classic or Yakuza, tap Enter, select the number of players and tap Start game. Pass the device around. Each player taps to see their role, then taps again to hide it before passing it on."],
        ["Why is the host silent?", "Check the speaker control in the game, raise the device’s media volume and check whether the sound is going to headphones. The host is prerecorded. You don’t need to allow microphone access."],
        ["Why is the timer still running?", "A night choice locks when you tap. The voice waits until the timer ends so nobody can guess who moved. There is no vote in the introductory round."],
        ["How do I get back to a game?", "Tap Resume game on the same device. To remove a saved session, use the trash icon beside it. For the rules, tap the information icon on a game mode."],
        ["Still need help?", "Email Dato Sebiskveradze with the device model, OS version, game mode and what happened. Please leave out player details and private information."],
      ],
    },
    privacy: {
      title: "Privacy policy",
      intro: "Effective December 25, 2026. This policy covers Mafia: Card Game for iPhone and iPad, developed by Dato Sebiskveradze.",
      sections: [
        ["What the app collects", "The game does not collect, sell or share personal data. It has no accounts, tracking, third-party analytics or advertising. It does not ask for names or access your microphone, camera, contacts or location."],
        ["Playing together", "Players use numbered seats on a single device. Conversations take place in the room. The app does not record, transmit or publish speech. Narration and artwork are included in the app. There is no chat, profile, feed or upload feature."],
        ["Storage and deletion", "Game progress, roles, choices and preferences are stored locally on your device, not on a developer server. Anyone with access to the device may be able to resume a game. Use the trash icon beside the saved game to delete it. Deleting the app, rather than offloading it, removes its local data."],
        ["Support and Apple services", "If you email support, I use your address and message to answer your request and keep them only as long as needed to resolve it. You can ask me to delete a support email. Apple handles App Store downloads and any optional diagnostics under its own privacy policy."],
        ["Changes and questions", "I will post policy changes here with a new effective date. For privacy questions or deletion requests, contact Dato Sebiskveradze."],
      ],
    },
  },
  ka: {
    support: {
      title: "თამაშის დახმარება",
      intro: "მაფიას 4-დან 12-მდე ადამიანი ერთად, ერთი iPhone-ით ან iPad-ით თამაშობს. ანგარიში და ცალკე წამყვანი არ გჭირდებათ.",
      sections: [
        ["როგორ დავიწყოთ?", "აირჩიეთ კლასიკა ან იაკუძა, მიუთითეთ მოთამაშეთა რაოდენობა და დაიწყეთ თამაში. მოწყობილობა ერთმანეთს რიგრიგობით გადაეცით. როლის სანახავად შეეხეთ ბარათს, შემდეგ ისევ შეეხეთ, რომ დამალოთ."],
        ["რატომ არ ისმის წამყვანის ხმა?", "თამაშში შეამოწმეთ დინამიკის ღილაკი, აუწიეთ მოწყობილობას ხმას და ნახეთ, ყურსასმენი ხომ არ არის დაკავშირებული. წამყვანის ხმა წინასწარ ჩაწერილია. მიკროფონზე წვდომა საჭირო არ არის."],
        ["რატომ არ ჩერდება წამზომი?", "ღამით არჩევანი შეხებისთანავე ფიქსირდება. წამყვანი დროს ბოლომდე იცდის, რომ სხვები ვერ მიხვდნენ, ვინ შეეხო ეკრანს. გაცნობით რაუნდში კენჭისყრა არ იმართება."],
        ["როგორ გავაგრძელო თამაში?", "იმავე მოწყობილობაზე აირჩიეთ თამაშის გაგრძელება. შენახული თამაშის წასაშლელად შეეხეთ ურნის ხატულას. წესების სანახავად შეეხეთ ინფორმაციის ხატულას."],
        ["კიდევ გჭირდებათ დახმარება?", "მომწერეთ მოწყობილობის მოდელი, სისტემის ვერსია, თამაშის რეჟიმი და პრობლემის აღწერა. ნუ გამოგზავნით მოთამაშეთა პირად მონაცემებს."],
      ],
    },
    privacy: {
      title: "კონფიდენციალურობის პოლიტიკა",
      intro: "ძალაშია 2026 წლის 25 დეკემბრიდან. პოლიტიკა ეხება დათო სებისკვერაძის მიერ შექმნილ თამაშს Mafia: Card Game iPhone-სა და iPad-ზე.",
      sections: [
        ["მონაცემები", "თამაში არ აგროვებს, ყიდის ან აზიარებს პირად მონაცემებს. მასში არ არის ანგარიშები, თვალთვალი, მესამე მხარის ანალიტიკა ან რეკლამა. აპი არ ითხოვს სახელებს ან წვდომას მიკროფონზე, კამერაზე, კონტაქტებსა და მდებარეობაზე."],
        ["თამაშის დროს", "მოთამაშეები იყენებენ ნომრებს და ერთ მოწყობილობას. აპი მათ საუბარს არ იწერს, არ გადასცემს და არ აქვეყნებს. ხმა და ილუსტრაციები აპშია ჩაშენებული. ჩატი, პროფილი, საჯარო არხი და ფაილების ატვირთვა არ არის."],
        ["შენახვა და წაშლა", "თამაშის მიმდინარეობა, როლები, არჩევანი და პარამეტრები ინახება მოწყობილობაზე და არა დეველოპერის სერვერზე. მოწყობილობაზე წვდომის მქონე პირს შეუძლია თამაშის გაგრძელება. თამაშის წასაშლელად შეეხეთ ურნის ხატულას. აპის სრულად წაშლით მოწყობილობიდან მისი ადგილობრივი მონაცემებიც იშლება."],
        ["დახმარება და Apple", "თუ მომწერთ, თქვენს ელფოსტასა და წერილს გამოვიყენებ პასუხის გასაცემად და შევინახავ მხოლოდ საკითხის მოგვარებამდე. შეგიძლიათ მოითხოვოთ წერილის წაშლა. App Store-იდან ჩამოტვირთვასა და ნებაყოფლობით დიაგნოსტიკას Apple თავისი პოლიტიკით მართავს."],
        ["ცვლილებები და კითხვები", "პოლიტიკის ცვლილებებს აქვე გამოვაქვეყნებ განახლებული თარიღით. კითხვების ან წაშლის მოთხოვნის შემთხვევაში მომწერეთ ელფოსტაზე."],
      ],
    },
  },
};

export function MafiaHelp({ locale, page }: { locale: Locale; page: "support" | "privacy" }) {
  const { title, intro, sections } = pages[locale][page];
  const other = page === "support" ? "privacy" : "support";
  return (
    <article className={`studio-wrap ${css.help}`}>
      <Link href={studioPath(locale, "/portfolio/mafia")}>Mafia: Card Game</Link>
      <h1>{title}</h1>
      <p>{intro}</p>
      {sections.map(([question, answer]) => (
        <section key={question}>
          <h2>{question}</h2>
          <p>{answer}</p>
        </section>
      ))}
      <a href="mailto:sebiskveradzed@gmail.com?subject=Mafia%3A%20Card%20Game">sebiskveradzed@gmail.com</a>
      <Link href={studioPath(locale, `/mafia/${other}`)}>{pages[locale][other].title}</Link>
    </article>
  );
}
