import type { Metadata } from "next";
import type { ReactNode } from "react";
import Script from "next/script";
import { GoogleTagManager } from '@next/third-parties/google';

export const metadata: Metadata = {
  metadataBase: new URL("https://outwinads.com"),
  icons: {
    icon: "/Icon.svg",
  },
};

export default function AppLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="ar" dir="rtl" className="font-arabic">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        {/* Google Analytics - lazyOnload keeps the Main Thread unblocked during initial paint */}
        <Script
          src="https://www.googletagmanager.com/gtag/js?id=G-VL5YLL4VGS"
          strategy="lazyOnload"
        />
        <Script id="google-analytics" strategy="lazyOnload">
          {`
            window.dataLayer = window.dataLayer || [];
            function gtag(){dataLayer.push(arguments);}
            gtag('js', new Date());

            gtag('config', 'G-VL5YLL4VGS');
          `}
        </Script>
        {/* eslint-disable-next-line @next/next/no-page-custom-font -- Material Symbols
            variable icon font has no next/font/google wrapper */}
        <link
          href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="antialiased">{children}</body>
      <GoogleTagManager   gtmId={process.env.NEXT_PUBLIC_GTM_ID!} />
    </html>
  );
}
