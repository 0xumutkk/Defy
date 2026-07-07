import type { Metadata } from "next";
// @ts-ignore: side-effect import of CSS module without type declarations
import "./globals.css";
import { Providers } from "@/components/providers";

export const metadata: Metadata = {
  title: "Defy",
  description: "Defy — sign in",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
