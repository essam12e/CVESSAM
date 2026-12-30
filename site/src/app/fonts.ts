import localFont from "next/font/local";

/*
 * Arabic and Latin subsets are separate families so each script gets its own file.
 * CSS stacks list Latin first (it has no Arabic glyphs, so Arabic falls through to the Arabic face).
 * Latin faces have no generated fallback, otherwise Arabic text would stop at the fallback font.
 */
export const alexLat = localFont({
  variable: "--font-alex-lat",
  display: "swap",
  adjustFontFallback: false,
  fallback: [],
  src: [
    { path: "../fonts/alexandria-latin-300-normal.woff2", weight: "300" },
    { path: "../fonts/alexandria-latin-600-normal.woff2", weight: "600" },
    { path: "../fonts/alexandria-latin-800-normal.woff2", weight: "800" }
  ]
});
export const alexAr = localFont({
  variable: "--font-alex-ar",
  display: "swap",
  src: [
    { path: "../fonts/alexandria-arabic-300-normal.woff2", weight: "300" },
    { path: "../fonts/alexandria-arabic-600-normal.woff2", weight: "600" },
    { path: "../fonts/alexandria-arabic-800-normal.woff2", weight: "800" }
  ]
});
export const plexLat = localFont({
  variable: "--font-plex-lat",
  display: "swap",
  adjustFontFallback: false,
  fallback: [],
  src: [
    { path: "../fonts/ibm-plex-sans-arabic-latin-400-normal.woff2", weight: "400" },
    { path: "../fonts/ibm-plex-sans-arabic-latin-500-normal.woff2", weight: "500" },
    { path: "../fonts/ibm-plex-sans-arabic-latin-600-normal.woff2", weight: "600" }
  ]
});
export const plexAr = localFont({
  variable: "--font-plex-ar",
  display: "swap",
  src: [
    { path: "../fonts/ibm-plex-sans-arabic-arabic-400-normal.woff2", weight: "400" },
    { path: "../fonts/ibm-plex-sans-arabic-arabic-500-normal.woff2", weight: "500" },
    { path: "../fonts/ibm-plex-sans-arabic-arabic-600-normal.woff2", weight: "600" }
  ]
});
export const mono = localFont({
  variable: "--font-mono",
  display: "swap",
  preload: false,
  src: [
    { path: "../fonts/jetbrains-mono-latin-400-normal.woff2", weight: "400" },
    { path: "../fonts/jetbrains-mono-latin-600-normal.woff2", weight: "600" }
  ]
});

export const fontVars = [alexLat, alexAr, plexLat, plexAr, mono].map((f) => f.variable).join(" ");
