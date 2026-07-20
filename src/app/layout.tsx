import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'UNELLEZ Tracker',
  description: 'Sistema de seguimiento de rutas de transporte UNELLEZ',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="es">
      <body>{children}</body>
    </html>
  );
}
