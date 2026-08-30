import type { Metadata, Viewport } from "next";
import { Noto_Sans_JP, Noto_Serif_JP, Space_Grotesk } from "next/font/google";
import { profile } from "@/content/profile";
import { publishedSocials, siteUrl } from "@/content/socials";
import "./globals.css";

const spaceGrotesk = Space_Grotesk({
  variable: "--font-space-grotesk",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

const notoSansJP = Noto_Sans_JP({
  variable: "--font-noto-sans-jp",
  subsets: ["latin"],
  weight: ["400", "500", "700"],
  display: "swap",
  preload: false,
});

const notoSerifJP = Noto_Serif_JP({
  variable: "--font-noto-serif-jp",
  subsets: ["latin"],
  weight: ["400"],
  display: "swap",
  preload: false,
});

const title = `${profile.name} — ${profile.tagline}`;

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: title,
    template: `%s | ${profile.name}`,
  },
  description: profile.metaDescription.ja,
  applicationName: "RENTARO / UNIVERSE",
  authors: [{ name: profile.name }],
  creator: profile.name,
  keywords: [
    "Rentaro Hayashi",
    "quantum sensing",
    "nanodiamond",
    "NV center",
    "T1 relaxometry",
    "osteoclast",
    "drug discovery",
    "量子センシング",
    "創薬",
    "破骨細胞",
  ],
  alternates: { canonical: "/" },
  openGraph: {
    type: "profile",
    title,
    description: profile.metaDescription.ja,
    url: siteUrl,
    siteName: "RENTARO / UNIVERSE",
    locale: "ja_JP",
    alternateLocale: ["en_US"],
  },
  twitter: {
    card: "summary_large_image",
    title,
    description: profile.metaDescription.en,
  },
  robots: {
    index: true,
    follow: true,
  },
};

export const viewport: Viewport = {
  themeColor: "#030712",
  colorScheme: "dark",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

/** 要件 §11.4: Person の JSON-LD */
const personJsonLd = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: profile.name,
  description: profile.metaDescription.en,
  url: siteUrl,
  alumniOf: {
    "@type": "CollegeOrUniversity",
    name: "Saga University, Faculty of Medicine",
  },
  knowsAbout: [
    "Medicine",
    "Emergency medicine",
    "Quantum sensing",
    "Nitrogen-vacancy centers in diamond",
    "Fluorescent nanodiamonds",
    "T1 relaxometry",
    "Bone remodeling",
    "Osteoclast biology",
    "Reactive oxygen species",
    "Drug discovery",
    "Preclinical efficacy evaluation",
  ],
  sameAs: publishedSocials.map((social) => social.href),
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="ja"
      className={`${spaceGrotesk.variable} ${notoSansJP.variable} ${notoSerifJP.variable} h-full`}
    >
      <body className="min-h-full bg-space text-starlight antialiased">
        <script
          type="application/ld+json"
          // JSON-LD は静的な自前データのみを出力する
          dangerouslySetInnerHTML={{ __html: JSON.stringify(personJsonLd) }}
        />
        {children}
      </body>
    </html>
  );
}
