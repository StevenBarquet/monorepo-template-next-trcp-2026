import 'react-forge-grid/dist/css/index.css';
import 'src/app/_styles/_index.scss';
import { type ReactElement } from 'react';
import { type Metadata, type Viewport } from 'next';
import { Inter } from 'next/font/google';
import { AllProviders } from '../_providers/AllProviders';
import { LayoutProvider } from '../_layout/LayoutProvider/LayoutProvider';
import { ServiceWorkerRegister } from '../_common/ServiceWorkerRegister/ServiceWorkerRegister';

const inter = Inter({
  subsets: ['latin'],
});

export const metadata: Metadata = {
  title: 'App Template',
  description: 'Next.js + tRPC + Firebase template',
  manifest: '/manifest.json',
  appleWebApp: {
    capable: true,
    statusBarStyle: 'black-translucent',
    title: 'App Template',
  },
  icons: {
    icon: '/icons/icon-192.png',
    apple: '/icons/apple-touch-icon.png',
  },
};

export const viewport: Viewport = {
  themeColor: '#000000',
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}): ReactElement {
  return (
    <html lang="es">
      <body className={inter.className}>
        <AllProviders>
          <LayoutProvider>{children}</LayoutProvider>
        </AllProviders>
        <ServiceWorkerRegister />
      </body>
    </html>
  );
}
