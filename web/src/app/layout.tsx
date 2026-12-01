import type { Metadata, Viewport } from "next";
import { Montserrat, Oswald } from "next/font/google";
import Header from "@/components/site/Header";
import Footer from "@/components/site/Footer";
import PhoneBar from "@/components/site/PhoneBar";
import Motion from "@/components/site/Motion";
import { SITE } from "@/content/site";
import "./globals.css";

const oswald = Oswald({ variable: "--font-oswald", subsets: ["latin"], display: "swap" });
const montserrat = Montserrat({ variable: "--font-montserrat", subsets: ["latin"], display: "swap" });

export const metadata: Metadata = {
  title: { default: `${SITE.name} · Private pool cottages in Wayanad`, template: `%s · ${SITE.name}` },
  description:
    "Five cottages at Kenichira, Wayanad: two with a private plunge pool, three with a walled garden, all with an open kitchen. Walk through a cottage in 3D, then enquire on WhatsApp.",
  openGraph: { type: "website", images: ["/img/wayanad/hero-chembra-1440.jpg"] },
};

export const viewport: Viewport = { themeColor: "#183c1e" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${oswald.variable} ${montserrat.variable}`} suppressHydrationWarning>
      <body>
        <a href="#main" className="skip">Skip to content</a>
        <Header />
        <main id="main">{children}</main>
        <Footer />
        <PhoneBar />
        <Motion />
      </body>
    </html>
  );
}
