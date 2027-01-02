import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { ErrorBoundary } from "@/components/ErrorBoundary";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "VibeLink — Random Video Chat",
  description: "Connect with random people instantly. Video chat with strangers. Fast, smooth, and addictive.",
  applicationName: "VibeLink",
  metadataBase: new URL("https://meetuphere.vercel.app"),
  openGraph: {
    title: "VibeLink",
    description: "Random video chat. Connect instantly.",
    type: "website",
    siteName: "VibeLink",
  },
  twitter: {
    card: "summary_large_image",
    title: "VibeLink",
    description: "Random video chat. Connect instantly.",
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "VibeLink",
  },
  icons: {
    icon: "/favicon.ico",
  },
};

export const viewport: Viewport = {
  themeColor: "#0a0a0f",
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${geistSans.variable} ${geistMono.variable}`}>
      <body className="h-screen w-screen overflow-hidden">
        <ErrorBoundary fallback={(error, reset) => (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-6">
            <div className="glass-strong rounded-xl p-8 text-center max-w-sm w-full">
              <h2 className="text-lg font-semibold text-white mb-2">Something went wrong</h2>
              <p className="text-text-muted text-sm mb-6">
                The app hit an unexpected error. Your camera and mic are safe — try again.
              </p>
              {error?.message ? (
                <p className="text-white/30 text-[11px] font-mono mb-6 break-words">{error.message}</p>
              ) : null}
              <button
                onClick={reset}
                className="w-full py-2.5 rounded-lg bg-gradient-to-r from-purple-500 to-pink-500 text-white text-sm font-medium hover:opacity-90 transition-all"
              >
                Try again
              </button>
            </div>
          </div>
        )}>
          {children}
        </ErrorBoundary>
      </body>
    </html>
  );
}
