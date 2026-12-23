// Small list for menus. Keep in sync with the slugs in guides-data.ts.
export const GUIDE_TOPICS = [
  { href: "/morocco-visa-uk", label: "Morocco Visa UK" },
  { href: "/morocco-evisa-uk", label: "Morocco eVisa" },
  { href: "/morocco-tourist-visa-uk", label: "Tourist Visa" },
  { href: "/morocco-business-visa-uk", label: "Business Visa" },
  { href: "/morocco-visa-uk-residents-brp", label: "UK Residents & BRP" },
];

export const GUIDE_CITIES = [
  "London", "Birmingham", "Manchester", "Leeds", "Liverpool", "Bradford", "Sheffield",
  "Leicester", "Nottingham", "Coventry", "Bristol", "Luton", "Slough",
].map((c) => ({ href: `/morocco-visa-${c.toLowerCase()}`, label: c }));
