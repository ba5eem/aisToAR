import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'About Me — Baseem Missaghi (Cyclebyte)',
  description:
    'I build software across embedded telemetry, cloud infrastructure, DevOps automation, and spatial interfaces—starting with AIS-to-AR (logreader) and continuing under Cyclebyte.',
};

export default function AboutPage() {
  return (
    <>
      <header className="monograph-header">
        <div className="container">
          <h1>I follow the signal all the way to the metal.</h1>
          <p className="lead">
            I&rsquo;m <strong>Baseem Missaghi</strong>—the engineer behind{' '}
            <code className="mono">AIS-to-AR</code> (originally{' '}
            <code className="mono">logreader</code>) and founder of <strong>Cyclebyte</strong>. I
            build systems spanning embedded telemetry, cloud infrastructure, DevOps automation, and
            human-centered product interfaces.
          </p>
        </div>
      </header>

      <section className="surface-vellum section-pad">
        <div className="container">
          <div className="editorial-split">
            <div>
              <h2>End-to-end ownership from my very first project.</h2>
            </div>
            <div>
              <p>
                When I started <code className="mono">logreader</code> in April 2018, there was no
                clean REST API waiting in the cloud. Making a single ship label appear on an iPhone
                screen meant owning every layer of the stack myself:
              </p>
              <ul>
                <li>Reading hardware LED blink diagnostics on a dual-channel VHF marine receiver;</li>
                <li>Debugging USB serial device descriptors across macOS and Raspbian Linux;</li>
                <li>Configuring headless USB-OTG networking and Wi-Fi access points on a Raspberry Pi Zero W;</li>
                <li>Translating WGS84 latitude and longitude into right-handed 3D AR camera meters;</li>
                <li>Partitioning 64,119 ship records so a single-core 1&nbsp;GHz edge CPU wouldn&rsquo;t stall;</li>
                <li>Co-authoring a 22-page formal technical report and demonstrating the hardware live to stakeholders.</li>
              </ul>
              <p>
                My engineering approach comes from an unconventional background: seven years managing
                clinical study data systems at <strong>Medtronic</strong>, five years leading and
                training teams at <strong>Apple</strong>, teaching JavaScript engineering at{' '}
                <strong>DevLeague</strong> while prototyping maritime AR at the{' '}
                <strong>University of Hawaiʻi Applied Research Laboratory</strong>, and growing into
                cloud, DevOps, and distributed infrastructure.
              </p>
            </div>
          </div>

          <div
            style={{
              marginTop: '3.25rem',
              paddingTop: '2.5rem',
              borderTop: '1px solid var(--hairline-vellum-strong)',
            }}
          >
            <div className="editorial-split">
              <div>
                <h2>What I&rsquo;m building at Cyclebyte.</h2>
              </div>
              <div>
                <p>
                  Today I build independent engineering tools and infrastructure under{' '}
                  <strong>Cyclebyte</strong>—continuing the exact line of systems thinking I started
                  with <code className="mono">AIS-to-AR</code>:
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
                      <strong>Spectavi</strong> revisits the question I started on Honolulu Harbor
                      in 2018—<em>&ldquo;point your phone at a building or a ship, tap it, and find
                      out what it is&rdquo;</em>—now architected with TypeScript, PostGIS, and
                      native Swift/ARKit, alongside <strong>Elevé</strong>, a zero-tracking,
                      free-forever career alignment app.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="surface-dark section-pad">
        <div className="container">
          <div className="instrument-frame" style={{ padding: 'clamp(1.5rem, 3.5vw, 2.5rem)' }}>
            <h2>Historical Work vs. Modern Portfolio Revival</h2>
            <p style={{ marginTop: '0.85rem' }}>
              I keep a strict line between the code I wrote in 2018–2019 and the modern web
              exhibition presenting it:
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
                  My Original 2018–2019 Codebase
                </strong>
                <p style={{ margin: 0, fontSize: '0.92rem' }}>
                  All 425 commits in <code className="mono">ba5eem/logreader</code> across{' '}
                  <code className="mono">master</code>, <code className="mono">rpi</code>, and{' '}
                  <code className="mono">workshop</code>: USB serial hardware integration,{' '}
                  <code className="mono">lib.js</code> Spherical Mercator and Haversine math, my
                  14-shard 64,119-MMSI lookup router, Mocha unit tests, Raspberry Pi Zero W AP
                  provisioning, and coastal field trials (with the formal AISHUD report co-authored
                  with Noah Hafner).
                </p>
              </div>

              <div style={{ padding: '1.15rem', background: '#060c13', border: '1px solid var(--hairline-dark)', borderRadius: '4px' }}>
                <strong style={{ color: 'var(--signal-brass)', display: 'block', marginBottom: '0.5rem' }}>
                  This AI-Assisted Portfolio Revival
                </strong>
                <p style={{ margin: 0, fontSize: '0.92rem' }}>
                  This Next.js static site, interactive browser simulator, Three.js 3D view, and
                  pre-rendered Manim mathematical animations were built with AI assistance to bring
                  my legacy hardware project into a browser—leaving my original{' '}
                  <code className="mono">ba5eem/logreader</code> repository completely untouched.
                </p>
              </div>
            </div>

            <div className="btn-row" style={{ marginTop: '2rem' }}>
              <Link href="/hire/" id="about-cta-hire" className="btn-primary">
                Work With Me →
              </Link>
              <a
                href="https://github.com/ba5eem"
                id="about-cta-github"
                target="_blank"
                rel="noopener noreferrer"
                className="btn-secondary"
              >
                My GitHub (@ba5eem) ↗
              </a>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
