import type { Metadata } from "next";
import { Plus_Jakarta_Sans,Newsreader  
} from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/sonner"

const plusJakartaSans = Plus_Jakarta_Sans({
  variable: "--font-plus-jakarta-sans",
  subsets: ["latin"],
});

const newsreader = Newsreader({
  variable: "--font-newsreader",
  subsets: ["latin"],
});


export const metadata: Metadata = {
  title: "PaperTrail",
  description: "A social reading platform for academic minds",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${plusJakartaSans.variable} ${newsreader.variable} antialiased`}
      >
        {children}
        <Toaster  />
      </body>
    </html>
  );
}
