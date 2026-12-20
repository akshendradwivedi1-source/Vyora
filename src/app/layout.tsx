import type { Metadata } from "next";
import { Inter, Space_Grotesk, Syne } from "next/font/google";
import "./globals.css";
import { CartProvider } from "@/context/CartContext";
import { AuthProvider } from "@/context/AuthContext";
import { ToastProvider } from "@/components/ui/Toast";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { CartDrawer } from "@/components/layout/CartDrawer";
import { AuthPromptModal } from "@/components/auth/AuthPromptModal";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-space-grotesk",
  display: "swap",
});

const syne = Syne({
  subsets: ["latin"],
  variable: "--font-syne",
  weight: ["600", "700", "800"],
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "VYORA — Spark Your Frequency | Premium Botanical Energy",
    template: "%s | VYORA",
  },
  description:
    "Discover VYORA: vibrant sparkling botanical energy beverages with natural caffeine, L-theanine, and zero added sugar. Shop Citrus Blast, Berry Rush, Tropical Storm & Original Energy.",
  keywords: [
    "VYORA",
    "botanical energy drink",
    "zero sugar sparkling energy",
    "India energy drink",
    "yuzu energy drink",
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${spaceGrotesk.variable} ${syne.variable}`}
    >
      <body className="bg-grain min-h-screen bg-[#07070B] text-[#F6F6F4] antialiased selection:bg-[#C8FF2E] selection:text-[#070A05]">
        <AuthProvider>
          <ToastProvider>
            <CartProvider>
              <Navbar />
              <main className="min-h-screen">{children}</main>
              <Footer />
              <CartDrawer />
              <AuthPromptModal />
            </CartProvider>
          </ToastProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
