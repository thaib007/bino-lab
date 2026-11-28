import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import "./globals.css";

const themeBoot = `(function(){try{var saved=localStorage.getItem("bigyanlab-theme");var light=saved==="light"||(saved!=="dark"&&window.matchMedia("(prefers-color-scheme: light)").matches);var root=document.documentElement;root.classList.toggle("light",light);root.classList.toggle("dark",!light);}catch(e){}})();`;

export const viewport: Viewport = {
  themeColor: "#10b981",
  width: "device-width",
  initialScale: 1,
};

export const metadata: Metadata = {
  title: "বিজ্ঞানাগার (BigyanLab BD) - এনসিটিবি ভার্চুয়াল সায়েন্স ল্যাব",
  description: "এনসিটিবি ৯ম-১২শ শ্রেণির পদার্থবিজ্ঞান, রসায়ন ও জীববিজ্ঞান ব্যবহারিক পরীক্ষার গ্যামিফায়েড ভার্চুয়াল ল্যাবরেটরি।",
  manifest: "/manifest.json",
  openGraph: {
    title: "বিজ্ঞানাগার (BigyanLab BD) - Gamified Virtual Science Lab",
    description: "NCTB Curriculum-Aligned Physics, Chemistry & Biology Virtual Laboratory for Bangladesh.",
    url: "https://bigyanlab.bd",
    siteName: "BigyanLab BD",
    locale: "bn_BD",
    type: "website",
  },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="bn" className="dark" suppressHydrationWarning>
      <body className="bg-slate-950 text-slate-100 antialiased min-h-screen">
        <script dangerouslySetInnerHTML={{ __html: themeBoot }} />
        {children}
      </body>
    </html>
  );
}
