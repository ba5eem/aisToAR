import React from 'react';
import Link from 'next/link';

export default function NotFound() {
  return (
    <section className="monograph-header" style={{ minHeight: '72vh', display: 'flex', alignItems: 'center' }}>
      <div className="container">
        <p className="mono" style={{ color: 'var(--signal-vermilion)', marginBottom: '0.75rem' }}>
          BEARING OUT OF SECTOR · HTTP 404
        </p>
        <h1>No vessel or chart plate at this coordinate.</h1>
        <p className="lead">
          The route you requested lies outside the exhibition&rsquo;s 3-mile visibility horizon.
        </p>
        <div className="btn-row" style={{ marginTop: '2rem' }}>
          <Link href="/" id="notfound-home-btn" className="btn-primary">
            Return to Pelorus Sightline →
          </Link>
          <Link href="/demo/" id="notfound-demo-btn" className="btn-secondary">
            Open Interactive Demo
          </Link>
        </div>
      </div>
    </section>
  );
}
