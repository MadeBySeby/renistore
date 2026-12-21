export const caseCopy = {
  en: {
    cargo: {
      facts: [["Warehouse staff", "30+"], ["Departments", "6+"], ["Employment", "Late 2024 – present"]],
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
    },
    store: {
      intro: "I built a streetwear shop in Georgian and English. Upload a photo and you’ll see the listing if the shop carries the item. For other items, you’ll get a price estimate that includes shipping.",
    },
  },
  ka: {
    cargo: {
      facts: [["საწყობის თანამშრომელი", "30+"], ["განყოფილება", "6+"], ["სამუშაო პერიოდი", "2024 წლის ბოლოდან დღემდე"]],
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
    },
    store: {
      intro: "ReniStore-ში ტანსაცმლის მოძებნა ფოტოთიც შეგიძლია. თუ ნივთი კატალოგშია, მის ფასსა და ზომებს ნახავ. თუ არ არის, გაიგებ, დაახლოებით რა დაგიჯდება მისი ჩამოტანა.",
    },
  },
} as const;
