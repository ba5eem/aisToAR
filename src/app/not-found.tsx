import React from 'react';
import { AppLink } from '@/lib/router';

export default function NotFound() {
  return (
    <section className="monograph-header" style={{ minHeight: '72vh', display: 'flex', alignItems: 'center' }}>
      <div className="container">
        <p className="mono" style={{ color: 'var(--signal-vermilion)', marginBottom: '0.75rem' }}>
          BEARING OUT OF SECTOR · HTTP 404
        </p>
        <h1>No vessel or chart plate at this coordinate.</h1>
        <p className="lead">
          The page you requested lies outside my 3-mile visibility horizon.
        </p>
        <div className="btn-row" style={{ marginTop: '2rem' }}>
          <AppLink href="/" id="notfound-home-btn" className="btn-primary">
            Return to AIS-to-AR Simulator →
          </AppLink>
          <AppLink href="/architecture/" id="notfound-arch-btn" className="btn-secondary">
            Explore Architecture
          </AppLink>
        </div>
      </div>
    </section>
  );
}
