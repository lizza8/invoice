import "./globals.css";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "InvoiceForge",
  description: "Advanced invoice system built for hackathon demos"
};

export default function RootLayout({
  children
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark">
      <body>
        <div className="min-h-screen bg-grid grid-overlay bg-grid [background-position:center]">
          {children}
        </div>
      </body>
    </html>
  );
}
