// Employment dates come from the CV. SetFlow starts at the first project commit.
export const linkedInUrl = "https://www.linkedin.com/in/dato-sebiskveradze-84aba6348/";

export const employment = [
  {
    company: "SpaceCargo",
    description: "spaceCargo",
    role: { en: "React Native & Full-Stack Developer", ka: "React Native და Full-Stack დეველოპერი" },
    start: { dateTime: "2024", label: { en: "Late 2024", ka: "2024 წლის ბოლოდან" } },
    end: null,
  },
  {
    company: "Artwear",
    description: "artwear",
    role: { en: "Full-Stack Developer", ka: "Full-Stack დეველოპერი" },
    start: { dateTime: "2023-07", label: { en: "Jul 2023", ka: "ივლისი 2023" } },
    end: { dateTime: "2023-09", label: { en: "Sep 2023", ka: "სექტემბერი 2023" } },
  },
  {
    company: "Shavi",
    description: "shavi",
    role: { en: "Game developer", ka: "თამაშების დეველოპერი" },
    start: null,
    end: null,
  },
] as const;

export const independent = [
  {
    company: "Vizrunot.ge",
    description: "vizrunot",
    role: { en: "Full-stack developer, independent project", ka: "Full-Stack დეველოპერი, დამოუკიდებელი პროექტი" },
    start: { dateTime: "2026-12", label: { en: "Dec 2026", ka: "2026 წლის დეკემბრიდან" } },
    end: null,
  },
  {
    company: "SetFlow",
    description: "setflow",
    role: { en: "Mobile developer, independent project", ka: "მობილური აპების დეველოპერი, დამოუკიდებელი პროექტი" },
    start: { dateTime: "2025-08", label: { en: "Aug 2025", ka: "2025 წლის აგვისტოდან" } },
    end: null,
  },
  {
    company: "Spy",
    description: "spy",
    role: { en: "Mobile developer, independent project", ka: "მობილური აპების დეველოპერი, დამოუკიდებელი პროექტი" },
    start: null,
    end: null,
  },
] as const;
