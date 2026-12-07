import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { CommitTimelineExplorer } from '@/components/CommitTimelineExplorer';

export const metadata: Metadata = {
  title: 'Development History — 425 Commits & Lineage',
  description:
    'Interactive historical record of my logreader (AIS-to-AR) codebase across master, rpi, and workshop (Apr 2018 – Jan 2019), and how it led into Cyclebyte.',
};

export default function HistoryPage() {
  return (
    <>
      <header className="monograph-header">
        <div className="container">
          <h1>425 commits across harbor, bench, and Raspberry Pi.</h1>
          <p className="lead">
            The verified commit history of my original <code className="mono">ba5eem/logreader</code>{' '}
            repository across three branches—and the multi-year spatial systems work that grew out
            of it.
          </p>
        </div>
      </header>

      <section className="surface-dark section-pad">
        <div className="container">
          <CommitTimelineExplorer />
        </div>
      </section>

      <section className="surface-vellum section-pad">
        <div className="container">
          <div className="editorial-split">
            <div>
              <h2>Branch forensics &amp; timestamp transparency.</h2>
              <p>
                Looking back at the full unshallowed Git graph shows three branches and an honest
                early-career Git learning curve.
              </p>
            </div>

            <div>
              <div className="spec-table-wrap">
                <table className="spec-table">
                  <thead>
                    <tr>
                      <th>Branch</th>
                      <th>Head SHA</th>
                      <th>Latest Commit</th>
                      <th>Purpose</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td className="mono">master</td>
                      <td className="mono">5079979</td>
                      <td className="mono">2019-01-12</td>
                      <td>Primary macOS development, 14-shard MMSI DB, Mocha suite, and field runbooks (<code className="mono">LANAI.md</code>, <code className="mono">MANTAS.md</code>).</td>
                    </tr>
                    <tr>
                      <td className="mono">rpi</td>
                      <td className="mono">de015c1</td>
                      <td className="mono">2018-12-12</td>
                      <td>Headless Raspberry Pi Zero W edge server; resolves merge conflict in <code className="mono">AIS_Decoder.js</code> and adapts <code className="mono">findPort()</code> for Linux <code className="mono">/dev/ttyACM0</code>.</td>
                    </tr>
                    <tr>
                      <td className="mono">workshop</td>
                      <td className="mono">1dfacfc</td>
                      <td className="mono">2018-06-21</td>
                      <td>Early-summer snapshot preserving root-level decoders alongside Node.js hardware and neural-network workshop experiments.</td>
                    </tr>
                  </tbody>
                </table>
              </div>

              <div className="vellum-plate" style={{ marginTop: '1.5rem' }}>
                <h3>Note on Git AuthorDate vs. CommitterDate</h3>
                <p style={{ marginBottom: 0 }}>
                  All timelines here use verified Git <code className="mono">CommitterDate</code>{' '}
                  timestamps (<code className="mono">2018-04-16</code> through{' '}
                  <code className="mono">2019-01-12</code>). 134 of the 425 commits have an{' '}
                  <code className="mono">AuthorDate</code> differing from{' '}
                  <code className="mono">CommitterDate</code> by more than two days (including
                  early <code className="mono">&quot;project backdate&quot;</code> commits and
                  offline catch-up batches). Reporting <code className="mono">CommitterDate</code>{' '}
                  keeps the record accurate.
                </p>
              </div>
            </div>
          </div>

          {/* Multi-Year Lineage Forward */}
          <div style={{ marginTop: '3.5rem', paddingTop: '2.5rem', borderTop: '1px solid var(--hairline-vellum-strong)' }}>
            <h2>How my work kept evolving after January 2019.</h2>
            <p>
              While commits inside <code className="mono">ba5eem/logreader</code> wrapped up in
              January 2019, the core engineering problem—turning live sensor telemetry and GPS
              geometry into clear situational awareness—carried straight into what I build today:
            </p>

            <div className="spec-table-wrap" style={{ marginTop: '1.5rem' }}>
              <table className="spec-table">
                <thead>
                  <tr>
                    <th>Era</th>
                    <th>My Project / Repository</th>
                    <th>Architectural Progression</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td className="mono">2018 – 2019</td>
                    <td><strong>AIS-to-AR (logreader)</strong></td>
                    <td>USB VHF AIS serial ingestion, Spherical Mercator AR offsets, 14-shard offline vessel lookup on Raspberry Pi Zero W.</td>
                  </tr>
                  <tr>
                    <td className="mono">2019 – 2020</td>
                    <td><strong>pistreaming · mapOffset · compendium</strong></td>
                    <td>Edge camera streaming, standalone GPS center-offset math utilities, and multi-agent drone swarm simulation tooling.</td>
                  </tr>
                  <tr>
                    <td className="mono">2020 – 2025</td>
                    <td><strong>Cloud, Kubernetes &amp; Systems Infrastructure</strong></td>
                    <td>Production cloud deployments (Azure Gov, Docker, Kubernetes PaaS, Node.js threadpool benchmarking, Postgres).</td>
                  </tr>
                  <tr>
                    <td className="mono">Cyclebyte</td>
                    <td><strong>Conspectus &amp; Spectavi</strong></td>
                    <td>Full-lifecycle containerized PostGIS + Fastify + MQTT/WebSocket common operating pictures (<code className="mono">Conspectus</code>) and TypeScript/PostGIS/ARKit spatial vessel &amp; building identification (<code className="mono">Spectavi</code>).</td>
                  </tr>
                </tbody>
              </table>
            </div>

            <div className="btn-row" style={{ marginTop: '2.25rem' }}>
              <Link href="/about/" id="history-cta-about" className="btn-primary">
                About Me →
              </Link>
              <Link href="/hire/" id="history-cta-hire" className="btn-secondary">
                Hire Me
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
