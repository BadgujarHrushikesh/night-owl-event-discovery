import type { Metadata } from "next";
import { Geist_Mono, Plus_Jakarta_Sans, Space_Grotesk } from "next/font/google";
import { AppUIProvider } from "@/common/providers";
import "./globals.css";

const spaceGrotesk = Space_Grotesk({
  variable: "--font-space-grotesk",
  subsets: ["latin"],
  display: "swap",
});

const plusJakartaSans = Plus_Jakarta_Sans({
  variable: "--font-plus-jakarta-sans",
  subsets: ["latin"],
  display: "swap",
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "Night Owl — Mumbai After-Hours Event Discovery",
  description:
    "Discover, filter, and save curated late-evening music, comedy, food, film, and art events across Mumbai.",
};

/**
 * Synchronous inline script executed before first paint to prevent theme FOUC
 * without causing React hydration mismatches or failing when storage is blocked.
 */
const THEME_INIT_SCRIPT = `(function(){try{var k="night-owl-theme";var t=localStorage.getItem(k);var next=t==="light"||t==="dark"?t:"dark";var r=document.documentElement;r.setAttribute("data-theme",next);r.style.colorScheme=next;}catch(e){}})();`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      data-theme="dark"
      suppressHydrationWarning
      className={`${spaceGrotesk.variable} ${plusJakartaSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      </head>
      <body className="min-h-full flex flex-col bg-background text-foreground font-sans">
        <AppUIProvider>{children}</AppUIProvider>
      </body>
    </html>
  );
}
