import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "SafariAI — Intelligent Travel Assistant",
  description:
    "AI-powered travel intelligence for Africa and beyond. Visa guides, destination tips, and real-time travel advice.",
  keywords: ["travel", "AI", "Kenya", "Africa", "visa", "travel assistant"],
  authors: [{ name: "SafariAI" }],
  icons: {
    icon: "/favicon.svg",
    shortcut: "/favicon.svg",
  },
  openGraph: {
    title: "SafariAI — Intelligent Travel Assistant",
    description: "Your AI-powered guide to travelling Africa and the world.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="grain antialiased">{children}</body>
    </html>
  );
}
