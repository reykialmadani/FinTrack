// Satu sumber kebenaran tema chart (DESAIN.md §7.1) — satu-satunya file selain
// globals.css yang boleh memuat hex.
export const chart = {
  income: "#0E8A4F",
  expense: "#D63B3B",
  accent: "#2F6BFF",
  grid: "#E6E8EE",
  text: "#5A6072",
  /** Palet kategorikal (pie §4.8) — navy sebagai anchor, melebar ke spektrum */
  categorical: [
    "#0D2040",
    "#2F6BFF",
    "#12A5B8",
    "#0E8A4F",
    "#C97A00",
    "#D63B3B",
    "#7C5CD6",
    "#5A6072",
  ],
} as const;
