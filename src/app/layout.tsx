import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'AI Ads Intelligence — Global Advertising Operating System',
  description:
    'One URL. One AI System. Product economics, 16-country market scoring, competitor intelligence, 9-network audiences, creative studio, and autonomous optimization.'
};

export default function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body className="min-h-screen bg-[#08090a] text-[#f3f4f6] selection:bg-[#5e6ad2]/35 selection:text-white">
        {children}
      </body>
    </html>
  );
}
