import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { ArchitectureExplorer } from '@/components/ArchitectureExplorer';
import { ManimFigure } from '@/components/ManimFigure';

export const metadata: Metadata = {
  title: 'Architecture & Technical Dossier',
  description:
    'Interactive six-stage architecture explorer with Recruiter, Developer, and Senior Engineer lenses, plus the technical dossier for my AIS-to-AR (logreader) codebase.',
};

export default function ArchitecturePage() {
  return (
    <>
      <header className="monograph-header">
        <div className="container">
          <h1>Inside the machine: RF serial to 3D horizon.</h1>
          <p className="lead">
            Trace how I turned 9,600&nbsp;bps VHF marine radio bursts into range-classified 3D
            Augmented Reality markers—inspectable from hiring impact, implementation mechanics, or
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

      <section className="surface-dark section-pad">
        <div className="container">
          <ArchitectureExplorer />

          <div style={{ marginTop: '3rem' }}>
            <ManimFigure
              id="arch-manim-mercator"
              videoSrc="/media/mercator-to-ar.mp4"
              posterSrc="/media/mercator-to-ar-poster.png"
              title="SPHERICAL MERCATOR TO AR CAMERA SPACE · lib.js:14-38"
              caption="Stepwise derivation of my _latLongToMerc() and transformPointToAR() pipeline: mapping WGS84 degrees onto cylindrical meters (R = 6,378,137m), subtracting the mobile observer's projected coordinate, and negating Δy into -Z for ViroReact's right-handed camera frustum."
            />
          </div>
        </div>
      </section>

      <section className="surface-vellum section-pad">
        <div className="container">
          <div className="editorial-split">
            <div>
              <h2>The Technical Dossier.</h2>
              <p>
                Everything below comes directly from my original{' '}
                <code className="mono">package.json</code>,{' '}
                <code className="mono">AIS_Decoder.js</code>, <code className="mono">lib.js</code>,{' '}
                <code className="mono">data/index.js</code>, and{' '}
                <code className="mono">test/test.js</code>—preserving my exact 2018 engineering
                choices alongside an honest assessment of their limits.
              </p>
            </div>

            <div>
              <div className="spec-table-wrap">
                <table className="spec-table">
                  <thead>
                    <tr>
                      <th>Layer</th>
                      <th>My 2018 Implementation</th>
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
                In early prototypes (<code className="mono">GPRMC.js:44</code>), I accidentally
                registered <code className="mono">port.on(&apos;data&apos;)</code> inside{' '}
                <code className="mono">app.get(&apos;/&apos;)</code>, triggering listener leaks and
                port lock crashes. In <code className="mono">AIS_Decoder.js</code>, I moved serial
                initialization to process boot with a <code className="mono">.catch()</code>{' '}
                diagnostic prompt and added <code className="mono">tempObj</code>—a fallback marker
                projected relative to the observer whenever indoor demo halls had no live VHF
                signal.
              </p>
            </div>

            <div className="vellum-plate">
              <h3>Performance &amp; Algorithmic Complexity</h3>
              <p>
                Horizontal sharding in <code className="mono">data/index.js</code> cut my MMSI
                lookup scans from 64,119 records down to 649–3,729 records for major flags. The main
                remaining bottleneck lived in <code className="mono">AIS_Decoder.js:93</code>:
                re-running <code className="mono">new Decoder(arr, true)</code> over the entire
                accumulated session array on every 1&nbsp;Hz request (<code className="mono">O(N)</code>{' '}
                per poll) and returning only <code className="mono">cleanArray.pop()</code>.
              </p>
            </div>

            <div className="vellum-plate">
              <h3>Testing Strategy &amp; Honest Test Drift</h3>
              <p>
                My <code className="mono">test/test.js</code> verified{' '}
                <code className="mono">toCompass</code>, <code className="mono">poiScaleSize</code>,{' '}
                <code className="mono">colorCircle</code>, <code className="mono">precision</code>,{' '}
                <code className="mono">findPort</code>, <code className="mono">transformPointToAR</code>,
                and <code className="mono">geo.bearing</code>. 29 of 31 assertions match{' '}
                <code className="mono">master</code>, while 2 <code className="mono">poiScaleSize</code>{' '}
                assertions still expect <code className="mono">70</code> (left in{' '}
                <code className="mono">pi_lib.js</code>) after I tuned{' '}
                <code className="mono">lib.js</code> in the field to <code className="mono">50</code>{' '}
                without CI running automatically.
              </p>
            </div>

            <div className="vellum-plate">
              <h3>Security, Privacy &amp; Technical Debt</h3>
              <p>
                Built strictly for isolated local Wi-Fi AP links between my pocket Pi server and a
                handheld test phone, the 2018 server used permissive CORS, unauthenticated{' '}
                <code className="mono">POST /</code>, and left an unresolved Git merge conflict on{' '}
                <code className="mono">master</code> (<code className="mono">AIS_Decoder.js:9-12</code>,
                fixed on my <code className="mono">rpi</code> branch). All local credentials and
                field logs from the original private repo are excluded from this site.
              </p>
            </div>
          </div>

          <div className="btn-row" style={{ marginTop: '2.75rem' }}>
            <Link href="/engineering/" id="arch-next-engineering" className="btn-primary">
              Read My 4 Engineering Case Studies →
            </Link>
            <Link href="/" id="arch-next-demo" className="btn-secondary">
              Back to Live Simulator
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
