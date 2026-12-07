'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { PelorusLogo } from './PelorusLogo';
import styles from './SiteHeader.module.css';

const PRIMARY_LINKS = [
  { href: '/', label: 'Simulator' },
  { href: '/architecture/', label: 'Architecture' },
  { href: '/engineering/', label: 'Engineering' },
  { href: '/history/', label: 'History' },
  { href: '/about/', label: 'About Me' },
];

export function SiteHeader() {
  const pathname = usePathname() || '/';
  const [menuOpen, setMenuOpen] = useState(false);

  const isActive = (href: string) => {
    const cleanPath = pathname.endsWith('/') ? pathname : `${pathname}/`;
    if (href === '/') return cleanPath === '/' || cleanPath === '/demo/';
    return cleanPath === href;
  };

  return (
    <header className={styles.header} id="site-header">
      <div className={`container ${styles.inner}`}>
        <Link
          href="/"
          id="nav-brand-home"
          className={styles.brandLink}
          aria-label="AIS-to-AR by Cyclebyte — Home"
          onClick={() => setMenuOpen(false)}
        >
          <PelorusLogo size={28} />
        </Link>

        <nav className={styles.desktopNav} aria-label="Primary navigation">
          {PRIMARY_LINKS.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              id={`nav-link-${item.label.toLowerCase().replace(/\s+/g, '-')}`}
              className={`${styles.navLink} ${isActive(item.href) ? styles.active : ''}`}
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className={styles.actions}>
          <Link href="/hire/" id="nav-cta-hire" className={styles.hireCta}>
            Hire Me →
          </Link>

          <button
            type="button"
            id="nav-mobile-toggle"
            className={styles.menuBtn}
            aria-expanded={menuOpen}
            aria-controls="mobile-navigation-drawer"
            aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            onClick={() => setMenuOpen((v) => !v)}
          >
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
              {menuOpen ? (
                <path d="M6 6l12 12M18 6L6 18" strokeLinecap="round" />
              ) : (
                <path d="M4 7h16M4 12h16M4 17h16" strokeLinecap="round" />
              )}
            </svg>
          </button>
        </div>
      </div>

      {menuOpen && (
        <nav
          id="mobile-navigation-drawer"
          className={styles.mobileDrawer}
          aria-label="Mobile navigation"
        >
          <div className="container">
            <ul className={styles.mobileList}>
              {PRIMARY_LINKS.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    id={`mobile-nav-${item.label.toLowerCase().replace(/\s+/g, '-')}`}
                    onClick={() => setMenuOpen(false)}
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
              <li>
                <Link href="/hire/" id="mobile-nav-hire" onClick={() => setMenuOpen(false)}>
                  Hire Me
                </Link>
              </li>
              <li>
                <Link href="/privacy/" id="mobile-nav-privacy" onClick={() => setMenuOpen(false)}>
                  Privacy &amp; Zero-Tracking Policy
                </Link>
              </li>
            </ul>
          </div>
        </nav>
      )}
    </header>
  );
}
