import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "SSP Nursing Care Services – Book a Home Healthcare Appointment",
  description:
    "Book professional home nursing care services online. SSP Nursing Care Services provides expert home nurses, IV drip administration, wound care, elderly care, physiotherapy and more.",
  keywords:
    "home nursing, home nurse booking, nursing care, IV drip, wound care, elderly care, post-operative care, SSP nursing",
  openGraph: {
    title: "SSP Nursing Care Services",
    description: "Professional Home Healthcare at Your Doorstep",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>
        <div className="bg-mesh" aria-hidden="true" />
        {children}
      </body>
    </html>
  );
}
