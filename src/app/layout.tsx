import type { ReactNode } from "react";
import type { Metadata } from "next";
import { Bricolage_Grotesque, Figtree } from "next/font/google";
import "./globals.css";
import { QueryProvider } from "./providers/QueryProvider";
import { TechGridBackground } from "./components/TechGridBackground";

const bricolage = Bricolage_Grotesque({ subsets: ["latin"], variable: "--font-bricolage" });
const figtree = Figtree({ subsets: ["latin"], variable: "--font-figtree" });

export const metadata: Metadata = {
  title: "QueryHub – Demo",
  description: "Explorador de repositorios de GitHub con TanStack Query",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="es" className={`${bricolage.variable} ${figtree.variable}`}>
      {/* Browser extensions can add attributes to <body> before React loads. */}
      <body suppressHydrationWarning className="antialiased">
        <TechGridBackground />
        <QueryProvider>{children}</QueryProvider>
      </body>
    </html>
  );
}
