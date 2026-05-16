import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import { Providers } from '@/components/providers';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
});

export const metadata: Metadata = {
  title: {
    default: 'ColTrade — Plataforma de Comercio Exterior',
    template: '%s | ColTrade',
  },
  description:
    'Plataforma de gestión de operaciones de importación y exportación colombiana.',
  keywords: ['comercio exterior', 'importación', 'exportación', 'Colombia', 'DIAN', 'TRM'],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es" className={inter.variable} data-scroll-behavior="smooth" suppressHydrationWarning>
      <body className="antialiased" suppressHydrationWarning>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
