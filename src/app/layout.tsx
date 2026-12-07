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
    default: 'AIS-to-AR by Cyclebyte — Live Ship Radio to Augmented Reality',
    template: '%s · AIS-to-AR by Cyclebyte',
  },
  description:
    'My first major engineering project (originally logreader, 2018–2019): decoding live 162 MHz VHF marine AIS ship transponders on a Raspberry Pi and projecting vessels into mobile Augmented Reality.',
  openGraph: {
    title: 'AIS-to-AR by Cyclebyte — Interactive Maritime Telemetry & AR Simulator',
    description:
      'Try the live browser simulator of my 2018–2019 VHF ship radio to Augmented Reality system, explore the 6-stage architecture, and inspect 425 commits of engineering evolution.',
    type: 'website',
    siteName: 'AIS-to-AR by Cyclebyte',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'AIS-to-AR by Cyclebyte — Live Ship Radio to Augmented Reality',
    description:
      'Interactive ITU-R M.1371 !AIVDM decoder, Spherical Mercator AR simulator, and architecture deep-dive.',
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
