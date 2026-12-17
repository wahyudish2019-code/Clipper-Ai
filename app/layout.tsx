import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Deep Talk Clipper OS",
  description: "Workspace riset, analisis, dan persetujuan konten untuk Deep Talk Society.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="id">
      <body>{children}</body>
    </html>
  );
}