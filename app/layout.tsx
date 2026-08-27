import type { Metadata } from 'next';
import './globals.css';
import { AuthProvider } from '@/context/AuthContext';

export const metadata: Metadata = {
  title: 'Analiza Sportivă AI — Swarm Intelligence & 9router Gateway',
  description: 'Centru de comandă pentru analiza meciurilor de fotbal (SuperLiga, UCL & Top Ligi) cu agenți swarm și gateway 9router pe SQLite.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ro" className="dark" suppressHydrationWarning>
      <body className="bg-[#09090b] text-[#fafafa] antialiased min-h-screen selection:bg-emerald-500 selection:text-black" suppressHydrationWarning>
        <AuthProvider>
          {children}
        </AuthProvider>
      </body>
    </html>
  );
}

