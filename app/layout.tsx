import './globals.css';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Meet AI Agent',
  description: 'AI-powered meeting assistant',
  metadataBase: new URL('https://agentic-5090ca82.vercel.app')
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="h-full bg-gray-50">
      <body className="min-h-screen text-gray-900 antialiased">{children}</body>
    </html>
  );
}
