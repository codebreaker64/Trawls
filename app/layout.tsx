import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Trawl - Autonomous Career Agent",
  description: "The first autonomous agent that doesn't just find jobs—it navigates the Open Web to apply for you.",
  keywords: ["job search", "career", "autonomous agent", "AI", "job application", "GPT-4", "automation"],
  authors: [{ name: "Trawl" }],
  openGraph: {
    title: "Trawl - Autonomous Career Agent",
    description: "The first autonomous agent that doesn't just find jobs—it navigates the Open Web to apply for you.",
    type: "website",
    siteName: "Trawl",
  },
  twitter: {
    card: "summary_large_image",
    title: "Trawl - Autonomous Career Agent",
    description: "The first autonomous agent that doesn't just find jobs—it navigates the Open Web to apply for you.",
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${inter.variable} h-full antialiased`}
    >
      <body className="bg-slate-950 text-indigo-50 antialiased min-h-full flex flex-col">{children}</body>
    </html>
  );
}
