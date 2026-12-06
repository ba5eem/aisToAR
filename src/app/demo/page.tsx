import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { LiveAisHudDemo } from '@/components/LiveAisHudDemo';

export const metadata: Metadata = {
  title: 'Interactive AIS-AR Laboratory — Synthetic Browser Simulation',
  description:
    'Interact with a faithful TypeScript port of ba5eem/logreader’s 2018 Spherical Mercator, Haversine, and MMSI-sharding algorithms running over synthetic ITU-R M.1371 !AIVDM packets.',
};

export default function DemoPage() {
  return (
    <>
      <header className="monograph-header">
        <div className="container">
          <h1>Interactive AIS-to-AR Sighting Laboratory.</h1>
          <p className="lead">
            Pan across Honolulu Harbor and Kalohi Channel, inject synthetic 168-bit{' '}
            <code className="mono">!AIVDM</code> transponder packets, and compare the exact 2018{' '}
            <code className="mono">lib.js</code> projection output against a modernized local
            tangent-plane engine.
          </p>
        </div>
      </header>

      <section className="surface-dark section-pad-tight">
        <div className="container">
          <LiveAisHudDemo />
        </div>
      </section>

      <section className="surface-vellum section-pad">
        <div className="container">
          <div className="editorial-split">
            <div>
              <h2>How mathematical fidelity was verified against 2018 tests.</h2>
            </div>
            <div>
              <p>
                In July 2018 (<code className="mono">fff429a</code>), Baseem authored{' '}
                <code className="mono">test/test.js</code>—a 372-line Mocha suite locking down
                exact coordinate projections around <code className="mono">R.startA</code> (
                <code className="mono">21.308059°N, -157.808972°W</code>).
              </p>
              <p>
                Our browser engine reproduces those exact assertions—for example, projecting{' '}
                <code className="mono">R.startA</code> relative to <code className="mono">R.endC</code>{' '}
                yields <code className="mono">{`{ x: -570.8463487885892, z: 455.0148759451695 }`}</code>{' '}
                to thirteen decimal places—while replacing all captured harbor radio logs with
                real-time synthetic ITU-R M.1371 encoders so zero sensitive field logs are exposed.
              </p>
              <div className="btn-row" style={{ marginTop: '1.5rem' }}>
                <Link href="/architecture/" id="demo-cta-architecture" className="btn-primary">
                  Examine System Architecture →
                </Link>
                <Link href="/engineering/" id="demo-cta-engineering" className="btn-secondary">
                  Read Engineering Case Studies
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
