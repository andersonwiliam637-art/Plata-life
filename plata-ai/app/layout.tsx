import type { Metadata, Viewport } from 'next';
import './globals.css';

const appName = 'Plata-Life';
const appDescription = 'Organiza tus finanzas, registra tus entrenamientos y construye hábitos sostenibles.';

export const metadata: Metadata = {
  metadataBase: new URL('https://plata-life.vercel.app'),
  title: {
    default: 'Plata-Life — Finanzas y bienestar',
    template: '%s | Plata-Life',
  },
  applicationName: appName,
  description: appDescription,
  manifest: '/manifest.webmanifest',
  icons: {
    icon: [{ url: '/icons/plata-life-icon.svg', type: 'image/svg+xml' }],
  },
  openGraph: {
    type: 'website',
    locale: 'es_GT',
    siteName: appName,
    title: 'Plata-Life — Finanzas y bienestar',
    description: appDescription,
    url: 'https://plata-life.vercel.app',
  },
  formatDetection: {
    telephone: false,
  },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#06110e',
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="es">
      <body>{children}</body>
    </html>
  );
}
