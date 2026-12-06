'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { PelorusLogo } from './PelorusLogo';
import styles from './SiteHeader.module.css';

const PRIMARY_LINKS = [
  { href: '/story/', label: 'The Story' },
  { href: '/architecture/', label: 'Architecture' },
  { href: '/engineering/', label: 'Engineering' },
  { href: '/history/', label: 'History' },
  { href: '/about/', label: 'Engineer' },
];

export function SiteHeader() {
  const pathname = usePathname() || '/';
  const [menuOpen, setMenuOpen] = useState(false);

  const isActive = (href: string) => {
    const cleanPath = pathname.endsWith('/') ? pathname : `${pathname}/`;
    return cleanPath === href;
  };

  return (
    <header className={styles.header} id="site-header">
      <div className={`container ${styles.inner}`}>
        <Link
          href="/"
          id="nav-brand-home"
          className={styles.brandLink}
          aria-label="Pelorus by Cyclebyte — Home"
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
          <Link
            href="/hire/"
            id="nav-link-hire"
            className={`${styles.hireLink} ${isActive('/hire/') ? styles.active : ''}`}
          >
            Hire Baseem
          </Link>
          <Link href="/demo/" id="nav-cta-demo" className={styles.demoBtn}>
            <span className={styles.daisyDot} aria-hidden="true" />
            Live Demo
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
              <li>
                <Link href="/" id="mobile-nav-home" onClick={() => setMenuOpen(false)}>
                  Home — Exhibition Entrance
                </Link>
              </li>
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
                <Link href="/demo/" id="mobile-nav-demo" onClick={() => setMenuOpen(false)}>
                  Interactive Demo (Synthetic AIS)
                </Link>
              </li>
              <li>
                <Link href="/hire/" id="mobile-nav-hire" onClick={() => setMenuOpen(false)}>
                  Hire Baseem Missaghi
                </Link>
              </li>
              <li>
                <Link href="/privacy/" id="mobile-nav-privacy" onClick={() => setMenuOpen(false)}>
                  Privacy &amp; Zero-Telemetry Policy
                </Link>
              </li>
            </ul>
          </div>
        </nav>
      )}
    </header>
  );
}
