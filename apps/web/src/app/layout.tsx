import type { Metadata } from 'next';
import { ClerkProvider } from '@clerk/nextjs';
import '../styles/globals.css';
import { ThemeProvider } from '@/components/layout/ThemeProvider';
import { Navbar } from '@/components/layout/Navbar';
import { ApiTokenProvider } from '@/components/layout/ApiTokenProvider';
import { SWRProvider } from '@/components/layout/SWRProvider';

export const metadata: Metadata = {
  title: 'Swiplash — News in 60 Words',
  description: 'Web2 + Web3 news summarized in 60 words, delivered instantly.',
  openGraph: {
    title: 'Swiplash',
    description: 'Web2 + Web3 news summarized in 60 words',
    type: 'website',
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <ClerkProvider>
      <html lang="en" suppressHydrationWarning>
        <body>
          <ApiTokenProvider />
          <SWRProvider>
            <ThemeProvider>
              <Navbar />
              <main className="min-h-screen pt-16 pb-8">{children}</main>
            </ThemeProvider>
          </SWRProvider>
        </body>
      </html>
    </ClerkProvider>
  );
}
