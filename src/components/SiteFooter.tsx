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
              An interactive engineering monograph reviving{' '}
              <code className="mono">ba5eem/logreader</code> (2018–2019)—Baseem Missaghi&rsquo;s
              first major systems codebase, which fused dual-channel VHF marine AIS transponders,
              Spherical Mercator geometry, and mobile Augmented Reality in Honolulu, Hawaiʻi.
            </p>
            <p className={styles.provenance}>
              Original software engineered by Baseem Missaghi (2018–2019). Portfolio exhibition and
              synthetic browser simulation curated under <strong>Cyclebyte</strong>.
            </p>
          </div>

          <div>
            <h3 className={styles.colTitle}>Exhibition Chapters</h3>
            <ul className={styles.linkList}>
              <li><Link href="/" id="footer-link-home">Home — The Sightline</Link></li>
              <li><Link href="/story/" id="footer-link-story">The Origin Story</Link></li>
              <li><Link href="/demo/" id="footer-link-demo">Interactive AIS-AR Demo</Link></li>
              <li><Link href="/architecture/" id="footer-link-architecture">Inside the Machine &amp; Dossier</Link></li>
              <li><Link href="/engineering/" id="footer-link-engineering">Engineering Case Studies</Link></li>
              <li><Link href="/history/" id="footer-link-history">425-Commit History</Link></li>
            </ul>
          </div>

          <div>
            <h3 className={styles.colTitle}>Engineer &amp; Cyclebyte</h3>
            <ul className={styles.linkList}>
              <li><Link href="/about/" id="footer-link-about">About Baseem Missaghi</Link></li>
              <li><Link href="/hire/" id="footer-link-hire">Hire &amp; Engineering Fit</Link></li>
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
            DATUM: WGS84 / EPSG:3857 · 21.3038°N 157.8784°W · HONOLULU HARBOR
          </span>
          <span>
            No cookies · No analytics · Synthetic maritime telemetry only
          </span>
        </div>
      </div>
    </footer>
  );
}
