import "./globals.css";
import type { Metadata } from "next";
import { Archivo } from "next/font/google";
import { ThemeProvider } from "@/components/shared/theme-provider";
import StoreProvider from "@redux/StoreProvider";
import { Toaster } from 'sonner';

const archivo = Archivo({
  subsets: ["latin"],
  axes: ["wdth"],
  variable: "--font-archivo",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Chatex",
  description: "Post short shouts, follow people and keep talking in direct messages.",
};

/**
 * Root layout component for the application.
 * Wraps the entire application with theme provider and Redux store.
 */
export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning className={archivo.variable}>
      <body className="font-sans antialiased">
          {/* Theme & State Providers */}
          <ThemeProvider
            attribute="class"
            defaultTheme="system"
            enableSystem
            disableTransitionOnChange
          >
             <StoreProvider>
              {/* Toast Notifications */}
              <Toaster closeButton position="top-center" richColors />
            {children}
            </StoreProvider>
          </ThemeProvider>
      </body>
    </html>
  );
}
