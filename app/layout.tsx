import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "MAMLA — Define Your Era",
  description: "MAMLA 2027. Modern essentials, considered design.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}
