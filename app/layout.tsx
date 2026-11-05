import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Creative Canvas | Handmade Paintings",
  description:
    "Discover original handmade paintings by Creative Canvas and order with Cash on Delivery.",
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000",
  ),
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
