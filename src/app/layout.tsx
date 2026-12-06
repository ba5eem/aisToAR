import type { Metadata, Viewport } from 'next';
import { Newsreader, Plus_Jakarta_Sans, JetBrains_Mono } from 'next/font/google';
import './globals.css';
import { SiteHeader } from '@/components/SiteHeader';
import { SiteFooter } from '@/components/SiteFooter';

const newsreader = Newsreader({
  subsets: ['latin'],
  variable: '--font-serif',
  style: ['normal', 'italic'],
  weight: ['400', '500'],
  display: 'swap',
});

const jakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  variable: '--font-sans',
  weight: ['400', '500', '600', '700'],
  display: 'swap',
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  variable: '--font-mono',
  weight: ['400', '500'],
  display: 'swap',
});

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#081018',
};

export const metadata: Metadata = {
  title: {
    default: 'Pelorus by Cyclebyte — From Logreader to Maritime AR Sightline',
    template: '%s · Pelorus by Cyclebyte',
  },
  description:
    'An interactive software engineering exhibition exploring Baseem Missaghi’s first major codebase (logreader / AISHUD, 2018–2019): fusing VHF marine AIS radio, Spherical Mercator geometry, and mobile Augmented Reality.',
  openGraph: {
    title: 'Pelorus by Cyclebyte — Engineering Exhibition of Logreader (2018–2019)',
    description:
      'How a 24-line harbor text parser evolved over 425 commits into a real-time VHF radio, Raspberry Pi Zero W, and mobile Augmented Reality sighting instrument.',
    type: 'website',
    siteName: 'Pelorus by Cyclebyte',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Pelorus by Cyclebyte — Engineering Exhibition of Logreader',
    description:
      'Interactive 3D architecture, Manim mathematical proofs, and live synthetic !AIVDM simulation of a 2018 maritime AR system.',
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${newsreader.variable} ${jakarta.variable} ${jetbrainsMono.variable}`}
    >
      <body>
        <a href="#main-content" className="skip-link">
          Skip to main content
        </a>
        <SiteHeader />
        <main id="main-content">{children}</main>
        <SiteFooter />
      </body>
    </html>
  );
}
