import type { Metadata } from 'next';
import Script from 'next/script';
import { hanken, roundedElegance } from '@/lib/fonts';
import './globals.css';
import { ConfigureAmplify } from '@/features/auth/lib/amplify';
import { SIDEBAR_THEME_BOOTSTRAP_SRC } from '@/lib/sidebar-theme';

import { GoogleAnalytics } from '@/components/google-analytics';
import { Toaster } from '@/components/ui/sonner';

export const metadata: Metadata = {
  title: 'Nivarak - Unifying Eldercare',
  description:
    'Nivarak is an eldercare platform for independence assessment, daily care tasks, vitals, medications, and coordinated support between patients, families, and care teams.',
  icons: {
    icon: '/images/favicon.ico',
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <Script
          id="nivarak-sidebar-theme-bootstrap"
          src={SIDEBAR_THEME_BOOTSTRAP_SRC}
          strategy="beforeInteractive"
        />
        <GoogleAnalytics />
      </head>
      <body
        className={`${hanken.variable} ${roundedElegance.variable} ${hanken.className} min-h-screen font-sans antialiased`}
      >
        {/* ConfigureAmplify must run client-side before any Amplify auth call. */}
        <ConfigureAmplify />
        {children}
        <Toaster closeButton position="top-center" />
      </body>
    </html>
  );
}
