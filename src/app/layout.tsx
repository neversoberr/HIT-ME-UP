import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'AI Ads Intelligence — Global AI Advertising Operating System',
  description:
    'One URL. One AI System. Complete website intelligence, global market scoring, competitor & audience research, creative production studio, universal multi-platform campaign execution, and autonomous optimization.'
};

export default function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body className="min-h-screen bg-slate-950 text-slate-100 font-sans">
        {children}
      </body>
    </html>
  );
}
