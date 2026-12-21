export const caseCopy = {
  en: {
    cargo: {
      facts: [["Warehouse staff", "30+"], ["Departments", "6+"], ["Working here since", "Late 2024"]],
      heading: "One parcel, two screens",
      details: [
        ["From shelf to pickup", "Staff scan a parcel to record its shelf and any transfers. At pickup, the customer enters a code or scans a QR code. I use WebSockets to keep the customer’s terminal and the operator’s queue in sync."],
        ["When a scanner reads twice", "A scanner can read the same label twice before the first request finishes. I built a queue that keeps distinct codes in order and skips a code that’s already pending. This matters on older Android hardware, where responses can take longer."],
        ["When confirmation goes missing", "A lost response doesn’t tell the operator whether the handoff succeeded. The staff website checks the latest state before allowing another attempt. I test this with a simulated pickup where the final confirmation never arrives."],
      ],
    },
    spy: {
      intro: "I built Spy for groups of 3 to 20 people sharing one phone. Between turns, the app hides the card and shows the next player’s number. They can then reveal their own card in private.",
      stages: [
        ["Set up", "Choose the mode, players and number of spies."],
        ["Pass", "The next player sees their number with the card hidden."],
        ["Reveal", "A player opens their card to see the shared word."],
        ["Spy", "In Classic mode the spy sees their role instead of the word."],
        ["Vote", "Once everyone has played, the group votes."],
        ["Result", "The final screen reveals the spies and the winning team."],
      ],
      details: [
        ["Three ways to keep a secret", "In Classic, everyone except the spy knows the word. In Blind Word, the spy gets a related word. In Question mode, the spy answers a different question and the group compares everyone’s answers."],
        ["One phone, two languages", "I bundled the Georgian and English word packs and question pairs with the app. A round can run offline. Each turn starts with a hidden card, and the app waits for an answer in Question mode before it passes play to the next person."],
      ],
    },
    store: {
      intro: "I built a streetwear shop in Georgian and English. Upload a photo and you’ll see the listing if the shop carries the item. For other items, you’ll get a price estimate that includes shipping.",
      details: [
        ["Find the item first", "The server sends a resized photo and catalog options to the model. If the returned ID matches a real product, I show its stored price, available sizes and product page."],
        ["Show how much shipping adds", "For an item outside the catalog, the model estimates the price and weight. The server checks the values, converts the item price to Georgian lari and calculates shipping separately. Customers can see both parts of the estimate."],
        ["Check the order at checkout", "I use a Supabase database function to check the selected size and stock and read the current catalog price. Photo estimates stay marked as quotes for confirmation. Order emails use the customer’s language."],
      ],
    },
    mafia: [
      ["A narrator that follows the rules", "The game tracks which roles are in play and whose turn comes next. I mapped the steps to recorded instructions in three languages, including the discussion and voting phases."],
      ["Resume an interrupted round", "The app saves votes, role history and remaining time. I test restoring a game mid-turn and rejecting incomplete saves, so a player doesn’t have to restart the round after a break."],
    ],
  },
  ka: {
    cargo: {
      facts: [["საწყობის თანამშრომელი", "30+"], ["განყოფილება", "6+"], ["მუშაობის დასაწყისი", "2024 წლის ბოლო"]],
      heading: "ერთი ამანათი, ორი ეკრანი",
      details: [
        ["თაროდან გაცემამდე", "თანამშრომელი ამანათს ასკანერებს, რომ მიუთითოს თარო ან აღრიცხოს გადატანა. ამანათის მისაღებად მომხმარებელი ტერმინალზე კოდს აკრეფს ან QR კოდს დაასკანერებს. სტატუსს ტერმინალსა და ოპერატორის ეკრანზე WebSocket-ით ვაახლებ."],
        ["როცა სკანერი კოდს ორჯერ კითხულობს", "ზოგჯერ სკანერი იმავე კოდს მეორედ კითხულობს, სანამ სერვერიდან პასუხი მოვა. კოდებს რიგში ვამატებ და თანმიმდევრობით ვაგზავნი. თუ კოდი უკვე რიგშია ან პასუხს ველოდები, მას ხელახლა აღარ ვაგზავნი. ეს განსაკუთრებით მნიშვნელოვანია ძველ Android მოწყობილობებზე."],
        ["თუ დადასტურება არ მოვიდა", "კავშირის გაწყვეტისას ოპერატორმა შეიძლება ვერ გაიგოს, აღირიცხა თუ არა ამანათის გაცემა. სანამ მოქმედების გამეორებას დაუშვებს, შიდა ვებსაიტი სერვერზე ამოწმებს ბოლო სტატუსს. ამის შესამოწმებლად ტესტში ვქმნი შემთხვევას, როცა გაცემის დასტური იკარგება."],
      ],
    },
    spy: {
      intro: "Spy-ს ერთ ტელეფონზე 3-დან 20-მდე ადამიანი თამაშობს. სანამ ტელეფონი ხელიდან ხელში გადადის, ეკრანზე მხოლოდ მომდევნო მოთამაშის ნომერი ჩანს. ბარათს თვითონ მოთამაშე ხსნის.",
      stages: [
        ["დაწყება", "აირჩიე რეჟიმი, მოთამაშეებისა და ჯაშუშების რაოდენობა."],
        ["გადაცემა", "მომდევნო მოთამაშე თავის ნომერს ხედავს, ბარათი ჯერ დახურულია."],
        ["ბარათი", "მოთამაშე ბარათს ხსნის და საერთო სიტყვას იგებს."],
        ["ჯაშუში", "კლასიკურ რეჟიმში ჯაშუში სიტყვის ნაცვლად საკუთარ როლს ხედავს."],
        ["ხმის მიცემა", "ბოლო მოთამაშის სვლის შემდეგ ჯგუფი ხმას აძლევს."],
        ["შედეგი", "ბოლოს ჩანს, ვინ იყო ჯაშუში და რომელმა გუნდმა გაიმარჯვა."],
      ],
      details: [
        ["თამაშის სამი რეჟიმი", "კლასიკურ რეჟიმში სიტყვა ჯაშუშის გარდა ყველამ იცის. მეორე რეჟიმში ჯაშუში სხვა, მნიშვნელობით ახლოს მდგომ სიტყვას იღებს. კითხვების რეჟიმში კი მას განსხვავებული კითხვა ხვდება და ჯგუფი პასუხებს ადარებს."],
        ["ერთი ტელეფონი, ორი ენა", "ქართული და ინგლისური სიტყვები და კითხვები აპშივე შევინახე, ამიტომ თამაში ინტერნეტის გარეშეც შეიძლება. ყოველი სვლა დახურული ბარათით იწყება. კითხვების რეჟიმში მოთამაშე ჯერ პასუხს წერს და მხოლოდ ამის შემდეგ გადასცემს ტელეფონს სხვას."],
      ],
    },
    store: {
      intro: "შევქმენი ორენოვანი ონლაინმაღაზია, სადაც ნივთის მოძებნა ფოტოთიც შეიძლება. მთავარი ამოცანა იყო, მყიდველს ერთმანეთისგან მარტივად გაერჩია კატალოგის ფასი და წინასწარი შეფასება.",
      details: [
        ["არის თუ არა ნივთი კატალოგში", "სერვერი მოდელს შემცირებულ ფოტოსა და კატალოგის მონაცემებს უგზავნის. თუ მიღებული კოდი რეალურ პროდუქტს ემთხვევა, მომხმარებელს ვაჩვენებ მაღაზიაში მითითებულ ფასს, ზომებსა და ნივთის გვერდს."],
        ["რა ჯდება ჩამოტანა", "თუ ნივთი კატალოგში არ არის, მოდელი მის სავარაუდო ფასსა და წონას ადგენს. სერვერი ამოწმებს ორივე მნიშვნელობას, ფასს ლარში ითვლის და ტრანსპორტირების საფასურს ცალკე აჩვენებს."],
        ["შეკვეთის გაფორმება", "Supabase-ში დაწერილი ფუნქცია არჩეული ზომის მარაგსა და მიმდინარე ფასს ამოწმებს. ფოტოთი შეფასებული ნივთის ფასი დამატებით დასტურდება. შეკვეთის შესახებ წერილს მყიდველი არჩეულ ენაზე იღებს."],
      ],
    },
    mafia: [
      ["წამყვანი, რომელიც თამაშს მიჰყვება", "აპი აღრიცხავს, ვინ რა როლით თამაშობს და ვისი ჯერია. თითოეულ ეტაპს, მათ შორის მსჯელობასა და ხმის მიცემას, სამ ენაზე ჩაწერილი ხმოვანი ინსტრუქციები მოვარგე."],
      ["შეწყვეტილი თამაშის გაგრძელება", "აპი ინახავს ხმებს, როლების ისტორიასა და დარჩენილ დროს. ტესტებში ვამოწმებ, რომ თამაში იმავე სვლიდან გაგრძელდეს და აპმა არასრული ჩანაწერი არ ჩატვირთოს."],
    ],
  },
} as const;
