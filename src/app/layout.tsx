import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Toaster } from "react-hot-toast";
import { ThemeProvider } from "@/lib/theme-context";
import { AuthProvider } from "@/lib/auth-context";
import { BackgroundEffects } from "@/components/BackgroundEffects";
import { BackgroundMusic } from "@/components/BackgroundMusic";
import { CustomCursor } from "@/components/CustomCursor";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: "OrbitDine | Restaurant Management Software",
    template: "%s | OrbitDine",
  },
  description:
    "The ultimate restaurant QR ordering system and digital menu software. Replace manual order-taking with a real-time kitchen display system.",
  icons: {
    icon: "/logo.jpeg",
  },
  openGraph: {
    title: "OrbitDine | Restaurant Management Software",
    description:
      "QR ordering, digital menus, kitchen display system, and analytics in one premium restaurant operating system.",
    url: "https://orbitdine-red.vercel.app",
    siteName: "OrbitDine",
    type: "website",
    images: [
      {
        url: "/logo.jpeg",
        width: 512,
        height: 512,
        alt: "OrbitDine",
      },
    ],
  },
  twitter: {
    card: "summary",
    title: "OrbitDine | Restaurant Management Software",
    description:
      "QR ordering, digital menus, kitchen display system, and analytics in one premium restaurant operating system.",
    images: ["/logo.jpeg"],
  },
  metadataBase: new URL("https://orbitdine-red.vercel.app"),
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${geistSans.variable} ${geistMono.variable}`} suppressHydrationWarning>
      <body className="min-h-screen bg-background text-foreground antialiased" suppressHydrationWarning>
        <ThemeProvider>
          <AuthProvider>
            <Toaster
              position="top-right"
              toastOptions={{
                style: {
                  background: "#141414",
                  color: "#fafafa",
                  border: "1px solid #262626",
                  borderRadius: "12px",
                  fontSize: "14px",
                },
              }}
            />
            <BackgroundEffects />
            <BackgroundMusic />
            <CustomCursor />
            {children}
          </AuthProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
