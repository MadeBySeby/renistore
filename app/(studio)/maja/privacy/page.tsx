import styles from "./privacy.module.css";

export const metadata = {
  title: "Maja მაჯა · კონფიდენციალურობა · Privacy & data deletion",
  description: "How Maja handles messages, watch photos and orders, and how to request deletion.",
  robots: { index: true, follow: true },
};

function Contact() {
  return <a href="https://www.instagram.com/maja_georgia/" rel="noreferrer">@maja_georgia</a>;
}

export default function Privacy() {
  return (
    <main className={styles.notice}>
      <div className={styles.mast}>
        <strong>Maja <span lang="ka">მაჯა</span></strong>
        <div><a href="#ka" lang="ka">ქართული</a> · <a href="#en">English</a></div>
      </div>
      <section id="ka" lang="ka">
        <small>31 დეკემბერი, 2026</small>
        <h1>კონფიდენციალურობა</h1>
        <p>აქ აღწერილია, როგორ ამუშავებს „მაჯა“ თქვენს ინფორმაციას, როცა საათის შესახებ გვწერთ Facebook-ზე ან Instagram-ზე.</p>
        <h2>რას ვინახავთ და რატომ</h2>
        <p>კითხვებზე პასუხის გასაცემად და შეკვეთების აღსარიცხად ვიყენებთ მიმოწერას, გამოგზავნილ ფოტოებს, ანგარიშისა და შეტყობინების იდენტიფიკატორებს, თარიღებს და, თუ ხელმისაწვდომია, რეკლამის ნომერს. შეკვეთის ჩანაწერში შედის მოდელი, ფასი, სტატუსი, სახელი ან მომხმარებლის სახელი და შეკვეთისთვის საჭირო საკონტაქტო და მიწოდების დეტალები, თუ მათ მოგვაწვდით. გუნდის წევრს Marketplace-ის მიმოწერის შესაბამისი ნაწილის შეტანა ხელითაც შეუძლია.</p>
        <p>სისტემა ამზადებს პასუხებს გავრცელებულ კითხვებზე. როცა საათის ამოცნობაა საჭირო, ფოტოს გუნდის წევრი ამოწმებს. გთხოვთ, გამოგვიგზავნოთ მხოლოდ საათის ფოტო, პირადი დოკუმენტებისა და საბანკო მონაცემების გარეშე.</p>
        <h2>ვის აქვს წვდომა</h2>
        <p>მიმოწერას Meta-ს სერვისებით ვიღებთ. გუნდის სამუშაო სივრცეში მიმოწერა და ფოტოები დაშიფრულად ინახება Netlify-ზე. ელფოსტით მიღებულ შეტყობინებაში ვუთითებთ მოვლენის ტიპსა და დაცულ ბმულს. საათის მოსაძებნად გუნდის წევრმა შეიძლება შეინახოს ფოტო და გამოიყენოს ის Pinduoduo-ს სურათით ძიების ფუნქციაში.</p>
        <p>დაკავშირებული ანგარიშების შეტყობინებების სანახავად და პასუხების გასაგზავნად ვიყენებთ Zernio-ს. მას შეუძლია დაამუშაოს და შეინახოს მიმოწერის ისტორიაც, მათ შორის გამგზავნის სახელი, ანგარიშის იდენტიფიკატორები და დანართები. ჩატების ნახვისას „მაჯა“ მიმოწერის ცალკე ასლს არ ინახავს. წაშლის მოთხოვნისას Zernio-ში შენახულ მონაცემებსაც შევამოწმებთ.</p>
        <h2>ჩატში პასუხის მომზადება</h2>
        <p>მისალმებას და ზოგად კითხვებს ჩამოსვლის ვადისა და შეკვეთის წესის შესახებ შეიძლება ავტომატურად ვუპასუხოთ წინასწარ დაწერილი ტექსტით. განმეორებითი პასუხების თავიდან ასაცილებლად დროებით ვინახავთ შეტყობინების იდენტიფიკატორებიდან მიღებულ კოდს. ეს ჩანაწერი ტექსტს არ შეიცავს.</p>
        <p>გუნდის წევრს შეუძლია OpenAI-ს გადასცეს არჩეული ჩატის ბოლო ოთხი შეტყობინების ტექსტი პასუხის მონახაზისთვის ან ბოლო 20 ტექსტური შეტყობინება სტატუსის შესაფასებლად. თითოეული შეტყობინებიდან იგზავნება მაქსიმუმ 400 სიმბოლო. შეკვეთის ფორმის ველები ანალიზში არ შედის. არ ვურთავთ ფოტოებს, პროფილის სახელს ან ანგარიშის ნომერს. ვფარავთ ტელეფონის ნომრებისა და ელფოსტის გავრცელებულ ფორმატებს. ტექსტში სხვა პირადი მონაცემები შეიძლება დარჩეს. მონახაზს გაგზავნამდე ადამიანი ამოწმებს. თუ გუნდის წევრი ავტომატურ შეფასებას ჩართავს, აპი ხუთი წუთის შემდეგ აქტიურ მიმოწერას იმავე წესით აფასებს. ვინახავთ მხოლოდ სტატუსის კოდს, დროსა და კოდირებულ იდენტიფიკატორებს. AI გაყიდვას არ ადასტურებს.</p>
        <p>თუ კითხვა გაურკვეველია ან გუნდის ჩართვაა საჭირო, შეტყობინებას ვნიშნავთ გადასამოწმებლად. ელფოსტით იგზავნება მხოლოდ მიზეზი და ბმული, რომლის გასახსნელად ავტორიზაციაა საჭირო. სტატუსის, დროისა და კოდირებული იდენტიფიკატორების ჩანაწერებს 30 დღის შემდეგ მომდევნო განახლებისას ვშლით. გუნდის ბრაუზერში წაკითხვის ნიშნებისთვის ინახება კოდები, მიმოწერის ტექსტის გარეშე.</p>
        <h2>საათის ამოცნობა ფოტოთი</h2>
        <p>გუნდის წევრს შეუძლია საათის ფოტო მოდელისა და საძიებო სიტყვების დასადგენად OpenAI-ს გადასცეს. ვაგზავნით მხოლოდ შერჩეულ ფოტოს, ფაილის მეტამონაცემების გარეშე. ფოტოზე ხილული ტექსტიც ჩანს, ამიტომ გთხოვთ კადრში მხოლოდ საათი მოაქციოთ. მიმოწერას და ანგარიშის მონაცემებს ცალკე არ ვაგზავნით. შედეგს გუნდის წევრი ამოწმებს.</p>
        <p>პასუხის შენახვა API-ში გამორთულია. <a href="https://developers.openai.com/api/docs/guides/your-data">OpenAI-ის წესების</a> მიხედვით, უსაფრთხოების მიზნით მონაცემები ჩვეულებრივ 30 დღემდე შეიძლება შეინახონ. ცალკე ძებნისას „მაჯა“ ფოტოსა და შედეგს არ ინახავს. ჩატში უკვე მიღებულ ფოტოზე ქვემოთ აღწერილი წესები ვრცელდება.</p>
        <h2>შენახვა და წაშლა</h2>
        <p>სამუშაო სივრცეში თითოეული მიმოწერის ბოლო 70 შეტყობინებას ვინახავთ. ფოტოები და შეკვეთების ჩანაწერები ცალკე ინახება და ავტომატურად არ იშლება.</p>
        <p>თქვენი მონაცემების სანახავად, შესასწორებლად ან წასაშლელად მოგვწერეთ Instagram-ზე <Contact />. მიუთითეთ, სად მოგვწერეთ და დაახლოებით როდის. შესაძლოა, მოთხოვნის თავდაპირველი ანგარიშიდან დადასტურება გთხოვოთ. წაშლა ეხება „მაჯას“ ასლებს. Meta-სა და სხვა პლატფორმებზე შენახული ასლები ცალკე იმართება.</p>
      </section>
      <section id="en" lang="en">
        <small>31 December 2026</small>
        <h1>Privacy policy</h1>
        <p>This notice describes how Maja uses information when you ask us about watches on Facebook or Instagram.</p>
        <h2>Information we use</h2>
        <p>To answer questions, check watches and track order requests, we use messages, photos, account and message IDs, timestamps and the referring ad ID when available. We record the model, quote, order status, name or username and any contact and delivery details you provide for the order. Team members may enter relevant Marketplace conversations by hand.</p>
        <p>Rules help prepare answers to common questions. Our team reviews photos to identify watches. Please send only the watch image, without personal documents or payment information.</p>
        <h2>Access and sharing</h2>
        <p>We receive messages through Meta. The team inbox stores encrypted conversations and photos on Netlify. Email alerts include an event type and a private inbox link. To find a watch, a team member may save a photo and submit it to Pinduoduo’s image search.</p>
        <p>We use Zernio to view messages from connected accounts and send replies. Zernio may process and store chat history, including sender names, account identifiers and attachments. Viewing these chats does not save another copy of the messages in Maja. We also check Zernio when you request deletion.</p>
        <h2>Chat replies</h2>
        <p>We may automatically respond to greetings and general questions about delivery and ordering with fixed text. To prevent repeat replies we temporarily keep an opaque key derived from message identifiers, without message text.</p>
        <p>A team member can request a draft using text from up to four recent messages or a status assessment using up to 20 recent text messages in the selected chat. Each message is limited to 400 characters. We exclude order form fields from this analysis. We exclude photos, profile names and account IDs, and mask common phone and email formats. Other personal details in the text may remain. A person reviews the draft before sending. If a team member enables automatic assessments, the app evaluates active conversations after five minutes with the same limits. We retain only the category, timestamps and opaque references. AI cannot confirm a sale.</p>
        <p>We flag unclear messages and requests needing human review. Email alerts include only the reason and a link requiring sign-in. We discard status records with timestamps and hashed references on the first update after 30 days. Read markers on team devices use opaque references without message text.</p>
        <h2>Watch identification</h2>
        <p>A team member can send a selected watch photo to OpenAI to suggest a model and search terms for review. We strip file metadata and send only the image, without separate chat or account fields. Visible text is part of the photo. Please crop it to the watch.</p>
        <p>We disable API response storage. <a href="https://developers.openai.com/api/docs/guides/your-data">OpenAI’s data controls</a> describe abuse monitoring logs, normally retained for up to 30 days. Maja stores no extra photo or result for this lookup. Retention for photos already in the inbox is described below.</p>
        <h2 id="deletion">Retention and data deletion</h2>
        <p>Our inbox retains the latest 70 messages per conversation. Photos and order records are stored separately and have no automatic expiry.</p>
        <p>To access, correct or delete your data, send a direct message to <Contact /> on Instagram. Tell us which platform you used and roughly when you contacted us. We may ask you to confirm from the original account. Deletion applies to Maja’s copies. Meta and other platforms manage their own copies separately.</p>
      </section>
    </main>
  );
}
