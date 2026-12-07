import React from 'react';
import Link from 'next/link';
import { PelorusLogo } from './PelorusLogo';
import styles from './SiteFooter.module.css';

export function SiteFooter() {
  return (
    <footer className={styles.footer} id="site-footer">
      <div className="container">
        <div className={styles.grid}>
          <div className={styles.colBrand}>
            <PelorusLogo size={32} />
            <p className={styles.summary}>
              My first major engineering project, originally built in 2018–2019 as{' '}
              <code className="mono">logreader</code> in Honolulu, Hawaiʻi—fusing live 162&nbsp;MHz
              VHF ship transponders, Spherical Mercator math, and mobile Augmented Reality.
            </p>
            <p className={styles.provenance}>
              Original 2018–2019 system engineered by me (Baseem Missaghi). Interactive web revival
              built under <strong>Cyclebyte</strong>.
            </p>
          </div>

          <div>
            <h3 className={styles.colTitle}>Explore AIS-to-AR</h3>
            <ul className={styles.linkList}>
              <li><Link href="/" id="footer-link-home">Live Simulator</Link></li>
              <li><Link href="/architecture/" id="footer-link-architecture">Architecture &amp; Technical Dossier</Link></li>
              <li><Link href="/engineering/" id="footer-link-engineering">Engineering &amp; Evolution</Link></li>
              <li><Link href="/history/" id="footer-link-history">425-Commit History</Link></li>
            </ul>
          </div>

          <div>
            <h3 className={styles.colTitle}>Me &amp; Cyclebyte</h3>
            <ul className={styles.linkList}>
              <li><Link href="/about/" id="footer-link-about">About Me</Link></li>
              <li><Link href="/hire/" id="footer-link-hire">Hire Me</Link></li>
              <li><Link href="/privacy/" id="footer-link-privacy">Privacy (Zero Tracking)</Link></li>
              <li>
                <a
                  href="https://github.com/ba5eem"
                  id="footer-link-github"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  GitHub (@ba5eem) ↗
                </a>
              </li>
              <li>
                <a
                  href="https://conspectus.cyclebyte.dev"
                  id="footer-link-conspectus"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Conspectus by Cyclebyte ↗
                </a>
              </li>
              <li>
                <a
                  href="https://eleve.cyclebyte.dev"
                  id="footer-link-eleve"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Elevé by Cyclebyte ↗
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className={styles.colophon}>
          <span className="mono">
            AIS-to-AR · WGS84 / EPSG:3857 · 21.3038°N 157.8784°W · HONOLULU HARBOR
          </span>
          <span>
            No cookies · No analytics · Synthetic maritime telemetry only
          </span>
        </div>
      </div>
    </footer>
  );
}
