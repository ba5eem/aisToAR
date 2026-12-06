import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { ArchitectureExplorer } from '@/components/ArchitectureExplorer';
import { ManimFigure } from '@/components/ManimFigure';

export const metadata: Metadata = {
  title: 'System Architecture & Technical Dossier',
  description:
    'Interactive six-stage architecture explorer with Recruiter, Developer, and Senior Engineer lenses, plus the complete technical dossier for ba5eem/logreader (AISHUD).',
};

export default function ArchitecturePage() {
  return (
    <>
      <header className="monograph-header">
        <div className="container">
          <h1>Inside the machine: RF serial to 3D horizon.</h1>
          <p className="lead">
            Trace how a 9,600&nbsp;bps VHF marine radio burst becomes a range-classified 3D
            Augmented Reality marker—examined across career signal, implementation mechanics, and
            architectural trade-offs.
          </p>
          <dl className="meta-datum-strip">
            <div>
              <dt>Entry Point</dt>
              <dd>AIS_Decoder.js (Port 9000)</dd>
            </div>
            <div>
              <dt>Spatial Core</dt>
              <dd>lib.js (18 exported functions)</dd>
            </div>
            <div>
              <dt>Offline Registry</dt>
              <dd>data/index.js (14 MID shards + default DB)</dd>
            </div>
            <div>
              <dt>Edge Target</dt>
              <dd>Raspberry Pi Zero W (ARM11 · 512 MB RAM)</dd>
            </div>
          </dl>
        </div>
      </header>

      {/* 04 — INSIDE THE MACHINE */}
      <section className="surface-dark section-pad">
        <div className="container">
          <ArchitectureExplorer />

          <div style={{ marginTop: '3rem' }}>
            <ManimFigure
              id="arch-manim-mercator"
              videoSrc="/media/mercator-to-ar.mp4"
              posterSrc="/media/mercator-to-ar-poster.png"
              title="SPHERICAL MERCATOR TO AR CAMERA SPACE · lib.js:14-38"
              caption="Stepwise derivation of _latLongToMerc() and transformPointToAR(): mapping WGS84 degrees onto cylindrical meters (R = 6,378,137m), subtracting the mobile observer's projected coordinate, and negating Δy into -Z for ViroReact's right-handed camera frustum."
            />
          </div>
        </div>
      </section>

      {/* 08 — THE TECHNICAL DOSSIER */}
      <section className="surface-vellum section-pad">
        <div className="container">
          <div className="editorial-split">
            <div>
              <h2>The Technical Dossier.</h2>
              <p>
                Compiled directly from <code className="mono">package.json</code>,{' '}
                <code className="mono">AIS_Decoder.js</code>, <code className="mono">lib.js</code>,{' '}
                <code className="mono">data/index.js</code>, and{' '}
                <code className="mono">test/test.js</code>—preserving exact 2018 engineering choices
                alongside candid maintainability and performance assessments.
              </p>
            </div>

            <div>
              <div className="spec-table-wrap">
                <table className="spec-table">
                  <thead>
                    <tr>
                      <th>Layer</th>
                      <th>2018 Implementation</th>
                      <th>Role in Pipeline</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td><strong>RF &amp; GPS Hardware</strong></td>
                      <td className="mono">dAISy / dAISy+ VHF · USB GPS</td>
                      <td>Dual-channel 161.975 / 162.025 MHz AIS reception &amp; NMEA 0183 observer fix</td>
                    </tr>
                    <tr>
                      <td><strong>Edge Host</strong></td>
                      <td className="mono">macOS / Raspberry Pi Zero W</td>
                      <td>Offline Wi-Fi Access Point + USB CDC-ACM serial host (<code className="mono">rpi</code> branch)</td>
                    </tr>
                    <tr>
                      <td><strong>Runtime &amp; HTTP</strong></td>
                      <td className="mono">Node.js · Express 4.16.3 · CORS</td>
                      <td>1 Hz <code className="mono">POST /</code> JSON endpoint accepting observer <code className="mono">{`{lat, lon}`}</code></td>
                    </tr>
                    <tr>
                      <td><strong>Protocol Parsers</strong></td>
                      <td className="mono">serialport 6.2 · ais-decoder-ts 1.1 · node-nmea 1.0</td>
                      <td>USB serial discovery, ITU-R M.1371 6-bit <code className="mono">!AIVDM</code> &amp; <code className="mono">$GPRMC</code> decoding</td>
                    </tr>
                    <tr>
                      <td><strong>Geospatial Math</strong></td>
                      <td className="mono">Custom Mercator · haversine 1.1 · is-coordinates 2.0</td>
                      <td>Meter-space <code className="mono">(x, z)</code> offsets, range color classification, 16-wind bearings</td>
                    </tr>
                    <tr>
                      <td><strong>Mobile AR Client</strong></td>
                      <td className="mono">React Native · ViroReact (ARKit/ARCore)</td>
                      <td>Renders distance-scaled 3D vessel markers anchored to real horizon</td>
                    </tr>
                    <tr>
                      <td><strong>Verification</strong></td>
                      <td className="mono">Mocha 5.2 · Node assert</td>
                      <td>372-line unit test suite covering 13 pure helper functions in <code className="mono">test/test.js</code></td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          {/* Deep Engineering Subsections */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(290px, 1fr))',
              gap: '1.5rem',
              marginTop: '3rem',
            }}
          >
            <div className="vellum-plate">
              <h3>Error Handling &amp; Field Resilience</h3>
              <p>
                Early prototypes (<code className="mono">GPRMC.js:44</code>) registered{' '}
                <code className="mono">port.on(&apos;data&apos;)</code> inside{' '}
                <code className="mono">app.get(&apos;/&apos;)</code>, triggering listener leaks and
                port lock crashes. <code className="mono">AIS_Decoder.js</code> moved serial
                initialization to process boot with a <code className="mono">.catch()</code>{' '}
                diagnostic prompt and introduced <code className="mono">tempObj</code>—a deterministic
                fallback marker projected relative to the observer whenever indoor demo halls lacked
                live VHF reception.
              </p>
            </div>

            <div className="vellum-plate">
              <h3>Performance &amp; Algorithmic Complexity</h3>
              <p>
                Horizontal sharding in <code className="mono">data/index.js</code> cut MMSI lookup
                scans from 64,119 records down to 649–3,729 records for major maritime flags. The
                primary remaining bottleneck lived in <code className="mono">AIS_Decoder.js:93</code>:
                re-running <code className="mono">new Decoder(arr, true)</code> over the entire
                accumulated session array on every 1&nbsp;Hz request (<code className="mono">O(N)</code>{' '}
                per poll) and returning only <code className="mono">cleanArray.pop()</code>.
              </p>
            </div>

            <div className="vellum-plate">
              <h3>Testing Strategy &amp; Honest Test Drift</h3>
              <p>
                <code className="mono">test/test.js</code> verified{' '}
                <code className="mono">toCompass</code>, <code className="mono">poiScaleSize</code>,{' '}
                <code className="mono">colorCircle</code>, <code className="mono">precision</code>,{' '}
                <code className="mono">findPort</code>, <code className="mono">transformPointToAR</code>,
                and <code className="mono">geo.bearing</code>. Forensic inspection shows 29 of 31
                assertions match <code className="mono">master</code>, while 2{' '}
                <code className="mono">poiScaleSize</code> assertions expect <code className="mono">70</code>{' '}
                (preserved in <code className="mono">pi_lib.js</code>) after{' '}
                <code className="mono">lib.js</code> was tuned in the field to <code className="mono">50</code>{' '}
                without CI enforcement.
              </p>
            </div>

            <div className="vellum-plate">
              <h3>Security, Privacy &amp; Technical Debt</h3>
              <p>
                Designed strictly for isolated local Wi-Fi AP links between a pocket Pi server and a
                handheld test device, the 2018 server used permissive CORS, unauthenticated{' '}
                <code className="mono">POST /</code>, and left an unresolved Git merge conflict on{' '}
                <code className="mono">master</code> (<code className="mono">AIS_Decoder.js:9-12</code>,
                fixed on branch <code className="mono">rpi</code>). All local credentials and cloud
                experiment ARNs in the archival repo were audited and excluded from this publication.
              </p>
            </div>
          </div>

          <div className="btn-row" style={{ marginTop: '2.75rem' }}>
            <Link href="/engineering/" id="arch-next-engineering" className="btn-primary">
              Read the 4 Engineering Case Studies →
            </Link>
            <Link href="/demo/" id="arch-next-demo" className="btn-secondary">
              Run the Browser Simulation
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
