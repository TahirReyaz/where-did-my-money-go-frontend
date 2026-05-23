import type { Metadata } from "next";
import "@/app/globals.css";
import { APP_NAME } from "@/lib/constants";
import { AppProviders } from "@/components/providers/app-providers";

export const metadata: Metadata = {
  title: APP_NAME,
  description: "A private finance tracker for personal and group expenses."
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>
        <AppProviders>{children}</AppProviders>
      </body>
    </html>
  );
}
