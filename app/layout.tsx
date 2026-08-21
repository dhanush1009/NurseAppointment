import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"
  ),
  title: "SSP Nursing Care Services – Book a Home Healthcare Appointment",
  description:
    "Book professional home nursing care services online. SSP Nursing Care Services provides expert home nurses, IV drip administration, wound care, elderly care, physiotherapy and more.",
  keywords:
    "home nursing, home nurse booking, nursing care, IV drip, wound care, elderly care, post-operative care, SSP nursing",
  icons: {
    icon: "/logo.png",
    apple: "/logo.png",
  },
  openGraph: {
    title: "SSP Nursing Care Services",
    description: "Professional Home Healthcare at Your Doorstep",
    type: "website",
    images: [{ url: "/logo.png" }],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" data-theme="light" suppressHydrationWarning>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `
              try {
                var storedTheme = localStorage.getItem('ssp_theme');
                var activeTheme = storedTheme === 'dark' ? 'dark' : 'light';
                document.documentElement.setAttribute('data-theme', activeTheme);
              } catch (e) {}
            `,
          }}
        />
      </head>
      <body>
        <div className="bg-mesh" aria-hidden="true" />
        {children}
      </body>
    </html>
  );
}
