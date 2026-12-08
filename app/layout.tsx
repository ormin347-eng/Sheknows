import type { Metadata } from "next";
import "./globals.css";
export const metadata: Metadata = { title: "SheKnows — Study & Civic Reference", description: "Plain-language legal rights and verified support resources." };
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}
