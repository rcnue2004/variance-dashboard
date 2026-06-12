import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "MSFT Variance Analysis | FP&A Dashboard",
  description:
    "Budget vs. actual variance analysis dashboard for Microsoft quarterly financials — an FP&A portfolio project.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen antialiased">{children}</body>
    </html>
  );
}
