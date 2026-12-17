import type { ReactNode } from "react";
import type { Metadata } from "next";
import "./globals.css";
import { QueryProvider } from "./providers/QueryProvider";

export const metadata: Metadata = {
  title: "QueryHub",
  description: "Explorador de repositorios de GitHub con TanStack Query",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="es">
      {/* Browser extensions can add attributes to <body> before React loads. */}
      <body suppressHydrationWarning className="antialiased">
        <QueryProvider>{children}</QueryProvider>
      </body>
    </html>
  );
}
