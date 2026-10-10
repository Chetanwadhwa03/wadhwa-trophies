import type { Metadata } from 'next';
import { Toaster } from 'sonner';
import { business, siteUrl } from '@/lib/business';
import './globals.css';

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl()),
  title: {
    default: 'Wadhwa Trophies | Custom Trophies & Awards in Uttam Nagar, Delhi',
    template: '%s | Wadhwa Trophies',
  },
  description: business.description,
  icons: { icon: '/favicon.svg' },
  openGraph: {
    title: 'Wadhwa Trophies — Made for your moment',
    description: business.description,
    type: 'website',
    locale: 'en_IN',
    siteName: business.name,
  },
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>
        {children}
        <Toaster theme="dark" position="top-center" richColors />
      </body>
    </html>
  );
}
