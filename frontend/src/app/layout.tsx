import type { Metadata } from 'next';
import './globals.css';
import { AuthProvider } from '@/contexts/AuthContext';

export const metadata: Metadata = {
  title: 'Gestão de Ponto | Sistema de Calendário',
  description: 'Sistema completo de calendário online e gestão de ponto com controle de jornadas, feriados, banco de horas e dias abonados.',
  keywords: 'gestão de ponto, calendário, jornada de trabalho, banco de horas, feriados',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="pt-BR">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="min-h-screen" style={{ background: 'linear-gradient(135deg, #0f172a 0%, #0d1117 50%, #0f0a1e 100%)' }}>
        <AuthProvider>
          {children}
        </AuthProvider>
      </body>
    </html>
  );
}
