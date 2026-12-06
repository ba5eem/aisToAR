import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'About Baseem Missaghi — Systems Engineer & Founder of Cyclebyte',
  description:
    'The engineering trajectory behind Logreader / Pelorus: independent problem-solving across RF hardware, spatial math, cloud infrastructure, and Cyclebyte.',
};

export default function AboutPage() {
  return (
    <>
      <header className="monograph-header">
        <div className="container">
          <h1>Built by an engineer who follows the signal all the way to the metal.</h1>
          <p className="lead">
            <strong>Baseem Missaghi</strong> is the original developer behind{' '}
            <code className="mono">logreader</code> (AISHUD) and the founder of{' '}
            <strong>Cyclebyte</strong>—building software across embedded telemetry, cloud
            infrastructure, DevOps automation, and human-centered interfaces.
          </p>
        </div>
      </header>

      <section className="surface-vellum section-pad">
        <div className="container">
          <div className="editorial-split">
            <div>
              <h2>End-to-end ownership before it had a buzzword.</h2>
            </div>
            <div>
              <p>
                Most early-career portfolios stop at a CRUD interface backed by a hosted API. When
                Baseem began <code className="mono">logreader</code> in April 2018, there was no
                clean REST endpoint waiting in the cloud. Making a single ship label appear on an
                iPhone screen meant owning every layer of a physical system:
              </p>
              <ul>
                <li>Reading hardware LED blink codes on a dual-channel VHF marine receiver;</li>
                <li>Debugging USB serial device descriptors across macOS and Raspbian Linux;</li>
                <li>Configuring headless USB-OTG networking and Wi-Fi access points on a Raspberry Pi Zero W;</li>
                <li>Translating WGS84 latitude and longitude into right-handed 3D camera meters;</li>
                <li>Partitioning 64,119 ship records so an underpowered edge CPU wouldn&rsquo;t stall;</li>
                <li>Co-authoring a 22-page research report and standing in front of stakeholders to demonstrate it live.</li>
              </ul>
              <p>
                That willingness to cross boundaries—hardware to protocol, math to user experience,
                prototype to clear written communication—was forged across an unconventional career:
                seven years managing clinical study data forms at <strong>Medtronic</strong>, five
                years leading and training retail teams at <strong>Apple</strong>, teaching
                JavaScript engineering at <strong>DevLeague</strong> while prototyping AR systems at
                the <strong>University of Hawaiʻi Applied Research Laboratory</strong>, and scaling
                into cloud, DevOps, and distributed infrastructure.
              </p>
            </div>
          </div>

          {/* Cyclebyte Connection */}
          <div
            style={{
              marginTop: '3.25rem',
              paddingTop: '2.5rem',
              borderTop: '1px solid var(--hairline-vellum-strong)',
            }}
          >
            <div className="editorial-split">
              <div>
                <h2>The Cyclebyte Lineage.</h2>
              </div>
              <div>
                <p>
                  Today, Baseem builds independent engineering tools and infrastructure under{' '}
                  <strong>Cyclebyte</strong>—where the DNA of <code className="mono">logreader</code>{' '}
                  is unmistakable:
                </p>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginTop: '1.25rem' }}>
                  <div className="vellum-plate">
                    <h3>Conspectus (conspectus.cyclebyte.dev)</h3>
                    <p style={{ marginBottom: 0 }}>
                      Temporary, isolated common operating pictures for IoT field research—provisioning
                      dedicated per-event PostGIS databases, MQTT/WebSocket/LoRaWAN ingestion, live
                      MapLibre 3D maps, geofence alerting, and cryptographically signed teardown
                      receipts.
                    </p>
                  </div>
                  <div className="vellum-plate">
                    <h3>Spectavi &amp; Elevé (eleve.cyclebyte.dev)</h3>
                    <p style={{ marginBottom: 0 }}>
                      <strong>Spectavi</strong> revisits the exact physical question born on
                      Honolulu Harbor in 2018—<em>&ldquo;point your phone at a building or a ship,
                      tap it, and find out what it is&rdquo;</em>—now architected with TypeScript,
                      PostGIS, and native Swift/ARKit, alongside <strong>Elevé</strong>, a
                      zero-tracking, free-forever career alignment application.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* TRANSPARENT AUTHORSHIP DISTINCTION (Phase 5.09 Requirement) */}
      <section className="surface-dark section-pad">
        <div className="container">
          <div className="instrument-frame" style={{ padding: 'clamp(1.5rem, 3.5vw, 2.5rem)' }}>
            <h2>Authorship &amp; Archival Attribution Statement</h2>
            <p style={{ marginTop: '0.85rem' }}>
              Engineering credibility requires crystal-clear attribution between historical source
              work and modern presentation:
            </p>
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
                gap: '1.5rem',
                marginTop: '1.5rem',
              }}
            >
              <div style={{ padding: '1.15rem', background: '#060c13', border: '1px solid var(--hairline-dark)', borderRadius: '4px' }}>
                <strong style={{ color: 'var(--signal-daisy)', display: 'block', marginBottom: '0.5rem' }}>
                  Baseem Missaghi’s Historical Work (2018–2019)
                </strong>
                <p style={{ margin: 0, fontSize: '0.92rem' }}>
                  All 425 commits in <code className="mono">ba5eem/logreader</code> across{' '}
                  <code className="mono">master</code>, <code className="mono">rpi</code>, and{' '}
                  <code className="mono">workshop</code>: USB serial hardware integration,{' '}
                  <code className="mono">lib.js</code> Spherical Mercator and Haversine algorithms,
                  the 14-shard 64,119-MMSI lookup router, Mocha unit tests, Raspberry Pi Zero W
                  wireless AP provisioning, and coastal field trials (with formal AISHUD report
                  co-authored with Noah Hafner).
                </p>
              </div>

              <div style={{ padding: '1.15rem', background: '#060c13', border: '1px solid var(--hairline-dark)', borderRadius: '4px' }}>
                <strong style={{ color: 'var(--signal-brass)', display: 'block', marginBottom: '0.5rem' }}>
                  Modern AI-Assisted Portfolio Revival
                </strong>
                <p style={{ margin: 0, fontSize: '0.92rem' }}>
                  The <strong>Pelorus</strong> rebrand, Next.js static exhibition site, Three.js 3D
                  visualizations, pre-rendered Manim mathematical animations, synthetic browser{' '}
                  <code className="mono">!AIVDM</code> encoder/decoder, and editorial post-mortems
                  were created as an AI-assisted archival revival—preserving the original{' '}
                  <code className="mono">ba5eem/logreader</code> repository completely untouched.
                </p>
              </div>
            </div>

            <div className="btn-row" style={{ marginTop: '2rem' }}>
              <Link href="/hire/" id="about-cta-hire" className="btn-primary">
                Work with Baseem Missaghi →
              </Link>
              <a
                href="https://github.com/ba5eem"
                id="about-cta-github"
                target="_blank"
                rel="noopener noreferrer"
                className="btn-secondary"
              >
                View GitHub (@ba5eem) ↗
              </a>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
