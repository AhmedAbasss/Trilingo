import { Cairo, Inter, Noto_Sans_Arabic } from "next/font/google";

export const cairo = Cairo({
  subsets: ["arabic", "latin"],
  variable: "--font-cairo",
});

export const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  preload: false,
});

// Cairo lacks several Sorani letters (ڕ ڵ ۆ ێ), which breaks letter joining.
export const kurdish = Noto_Sans_Arabic({
  subsets: ["arabic"],
  variable: "--font-kurdish",
  preload: false,
});
