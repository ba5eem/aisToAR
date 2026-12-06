import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { ManimFigure } from '@/components/ManimFigure';
import { DaisyHardwareSim } from '@/components/DaisyHardwareSim';
import { RichText } from '@/components/RichText';
import { EVOLUTION_COMPARISONS } from '@/data/historicalArchive';
import { MID_SHARD_STATS, TOTAL_MMSI_DB_RECORDS } from '@/lib/pelorusEngine';
import styles from './engineering.module.css';

export const metadata: Metadata = {
  title: 'Engineering Challenges & Evolution of an Engineer',
  description:
    'Deep editorial case studies on ITU-R M.1371 6-bit decoding, outdoor AR perspective scaling, 64,119-vessel sharding on a Raspberry Pi Zero W, and 2018-vs-modern engineering reflections.',
};

export default function EngineeringPage() {
  return (
    <>
      <header className="monograph-header">
        <div className="container">
          <h1>Hard problems on real water—and what they taught.</h1>
          <p className="lead">
            Four technical case studies drawn directly from <code className="mono">ba5eem/logreader</code>,
            followed by a candid look at early-career imperfections and how Baseem architects
            telemetry systems today.
          </p>
        </div>
      </header>

      {/* CASE STUDY 01: VHF 6-BIT UNPACKING & HARDWARE DIAGNOSTICS */}
      <section className="surface-dark section-pad">
        <div className="container">
          <div className="editorial-split">
            <div>
              <h2>Case Study I — 168 bits of radio and uncooperative USB ports.</h2>
              <p>
                AIS Class A position reports pack MMSI identity, navigation status, turn rate, speed
                over ground, 28-bit signed longitude, 27-bit signed latitude, course, and heading
                into just <strong>28 six-bit ASCII characters</strong>. A single dropped byte or RF
                collision invalidates the entire sentence.
              </p>
              <p>
                On shore, hardware failure modes were physical as well as algorithmic: macOS laptops
                entering sleep mode severed the USB CDC-ACM link (<code className="mono">DAISY.md</code>),
                and migrating onto a headless Linux <strong>Raspberry Pi Zero W</strong> broke port
                auto-discovery when <code className="mono">/dev/tty.usbmodem*</code> became{' '}
                <code className="mono">/dev/ttyACM0</code>—fixed on branch{' '}
                <code className="mono">rpi</code> (<code className="mono">de015c1</code>).
              </p>
            </div>

            <div>
              <ManimFigure
                id="eng-manim-ais-unpack"
                videoSrc="/media/ais-bit-unpack.mp4"
                posterSrc="/media/ais-bit-unpack-poster.png"
                title="ITU-R M.1371 6-BIT PAYLOAD UNPACKER · !AIVDM → makeAisObj()"
                caption="How 28 six-bit ASCII characters unpack into a contiguous 168-bit binary vector, yielding a 30-bit MMSI routed to shard 367.js and signed 1/10,000th arc-minute coordinates."
              />
            </div>
          </div>

          <DaisyHardwareSim />
        </div>
      </section>

      {/* CASE STUDY 02 & 03: SHARDING 64,119 VESSELS + OUTDOOR AR PERSPECTIVE */}
      <section className="surface-vellum section-pad">
        <div className="container">
          <div className="editorial-split">
            <div>
              <h2>Case Study II — Sharding 64,119 ships for a 1 GHz single-core Pi.</h2>
              <p>
                AIS position packets arrive every 2–10 seconds, but ship names arrive only once
                every <strong>6 minutes</strong> in Type&nbsp;5 static broadcasts. To label hulls
                immediately offline at sea, Baseem compiled a <strong>64,119-record global MMSI
                registry</strong> (<code className="mono">f3174db</code>, June 29, 2018).
              </p>
              <p>
                Scanning a 5.8&nbsp;MB monolithic array via <code className="mono">Array.filter()</code>{' '}
                on every packet bogged down the Raspberry Pi Zero W&rsquo;s single-core ARM11 CPU.
                Three days later (<code className="mono">5d065a6</code>, July 2, 2018), he profiled
                3-digit <strong>ITU Maritime Identification Digit (MID)</strong> frequencies and
                split 21,464 high-traffic vessels across 14 country modules—cutting US{' '}
                <code className="mono">366xxx</code> scans by <strong>99.0%</strong> (649 vs.
                64,119 comparisons).
              </p>
            </div>

            <div>
              <ManimFigure
                id="eng-manim-shards"
                videoSrc="/media/mid-shard-lookup.mp4"
                posterSrc="/media/mid-shard-lookup-poster.png"
                title="COMPLEXITY EVOLUTION · O(N) SCAN → O(N/k) ITU SHARDS → O(1) MAP"
                caption="Comparison of the June 29 monolithic scan (64,119 records), the July 2 ITU 3-digit country-prefix router (data/index.js), and a modern O(1) in-memory hash index."
              />
            </div>
          </div>

          <div className="spec-table-wrap" style={{ marginTop: '1.75rem' }}>
            <table className="spec-table">
              <thead>
                <tr>
                  <th>Shard File</th>
                  <th>ITU MID Prefix</th>
                  <th>Flag Registry</th>
                  <th>Vessel Records</th>
                  <th>Scan Reduction vs. {TOTAL_MMSI_DB_RECORDS.toLocaleString()}</th>
                </tr>
              </thead>
              <tbody>
                {MID_SHARD_STATS.map((s) => {
                  const saved = ((1 - s.records / TOTAL_MMSI_DB_RECORDS) * 100).toFixed(1);
                  return (
                    <tr key={s.mid}>
                      <td className="mono">data/{s.mid}.js</td>
                      <td className="mono">{s.mid}xxxxxx</td>
                      <td>{s.country}</td>
                      <td className="mono">{s.records.toLocaleString()}</td>
                      <td className="mono">-{saved}%</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Case Study III & IV */}
          <div className={styles.dualCaseGrid}>
            <div className="vellum-plate">
              <h3>Case Study III — Defeating True-Scale Perspective in Outdoor AR</h3>
              <p>
                Consumer AR SDKs in 2018 (ARKit&nbsp;1.x / ViroReact) assumed tabletop distances of
                1–5 meters. Placing a vessel marker at its true Mercator offset of{' '}
                <code className="mono">(-2727m, +2655m)</code> caused perspective division to shrink
                a 1-meter mesh below a single pixel, while <code className="mono">0.000015°</code>{' '}
                GPS float jitter caused distant labels to dance across the sky.
              </p>
              <p style={{ marginBottom: 0 }}>
                <strong>Implemented solution:</strong> 6-decimal coordinate quantization (
                <code className="mono">precision(coord, 6)</code> ≈ 11&nbsp;cm), a hard 3-mile
                visibility horizon (<code className="mono">showDontShow</code>), ±100&nbsp;m
                cardinal calibration beacons (<code className="mono">geo._makeCompass</code>), and
                the 8-tier <code className="mono">poiScaleSize</code> multiplier (<code className="mono">10x</code>{' '}
                to <code className="mono">1000x</code>).
              </p>
            </div>

            <div className="vellum-plate">
              <h3>Case Study IV — Cross-Platform Serial Enumeration (macOS vs. Linux)</h3>
              <p>
                On macOS, the dAISy receiver enumerated as{' '}
                <code className="mono">/dev/tty.usbmodem14541</code>, so{' '}
                <code className="mono">findPort()</code> sliced{' '}
                <code className="mono">comName.substring(9).substring(8, 0) === &apos;usbmodem&apos;</code>.
                On Raspbian Linux, USB CDC-ACM devices enumerate as{' '}
                <code className="mono">/dev/ttyACM0</code>—where{' '}
                <code className="mono">substring(9)</code> stripped <code className="mono">/dev/ttyA</code>{' '}
                and left <code className="mono">&apos;CM0&apos;</code>!
              </p>
              <p style={{ marginBottom: 0 }}>
                <strong>Trade-off &amp; lesson:</strong> Branch <code className="mono">rpi</code>{' '}
                patched the string check to <code className="mono">test === &apos;CM0&apos;</code>{' '}
                under field deadline pressure. Today, matching hardware descriptors by USB{' '}
                <code className="mono">vendorId</code> / <code className="mono">productId</code>{' '}
                works identically across macOS, Linux, and Windows.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 07 — THE EVOLUTION OF AN ENGINEER */}
      <section className="surface-dark section-pad">
        <div className="container">
          <div className={styles.evolutionIntro}>
            <h2>The Evolution of an Engineer: 2018 vs. Today.</h2>
            <p>
              Rewriting early code to look flawless would miss the entire point of keeping an
              engineering archive. The bugs and detours inside <code className="mono">logreader</code>{' '}
              are concrete snapshots of a developer teaching himself binary streams, functional
              JavaScript, and spherical geometry in real time—contrasted below with how Baseem
              designs production systems today.
            </p>
          </div>

          <div className={styles.comparisonStack}>
            {EVOLUTION_COMPARISONS.map((comp) => (
              <article key={comp.id} className={`instrument-frame ${styles.compCard}`}>
                <div className={styles.compHeader}>
                  <h3>{comp.title}</h3>
                  <p><RichText text={comp.era2018Summary} /></p>
                  <p className={styles.whyNote}>
                    <strong>Why it happened in 2018:</strong> <RichText text={comp.whyItHappened} />
                  </p>
                </div>

                <div className={styles.codeDiffGrid}>
                  <div>
                    <div className={`mono ${styles.diffLabelOld}`}>
                      ORIGINAL 2018 IMPLEMENTATION (ba5eem/logreader)
                    </div>
                    <pre className="code-block">
                      <code>{comp.era2018Code}</code>
                    </pre>
                  </div>

                  <div>
                    <div className={`mono ${styles.diffLabelNew}`}>
                      MODERNIZED ARCHITECTURE (PROPOSED TODAY)
                    </div>
                    <pre className="code-block">
                      <code>{comp.modernCode}</code>
                    </pre>
                    <p className={styles.modernNote}><RichText text={comp.modernApproachSummary} /></p>
                  </div>
                </div>
              </article>
            ))}
          </div>

          {/* How I Would Architect Pelorus Today */}
          <div className={`instrument-frame ${styles.modernBlueprint}`}>
            <h3>How Baseem Would Architect Pelorus Today (Proposed Modern Blueprint)</h3>
            <p>
              <em>
                Note: The architecture below represents how Baseem designs telemetry systems today
                (as demonstrated in Cyclebyte&rsquo;s <strong>Conspectus</strong> and{' '}
                <strong>Spectavi</strong>), clearly distinguished from the 2018{' '}
                <code className="mono">logreader</code> prototype:
              </em>
            </p>
            <ul className={styles.blueprintList}>
              <li>
                <strong>Framed Stream Ingestion:</strong> Pipe USB CDC-ACM or UDP NMEA-over-IP
                through <code className="mono">ReadlineParser</code> with strict XOR checksum
                validation and multi-fragment Type&nbsp;5 sentence reassembly buffers.
              </li>
              <li>
                <strong>Stateful Track Table &amp; SQLite/PostGIS Registry:</strong> Replace the
                unbounded <code className="mono">arr</code> array and 14 JS shard files with an
                in-memory <code className="mono">Map&lt;MMSI, VesselTrack&gt;</code> backed by an
                embedded SQLite B-tree (on edge) or PostGIS spatial index (in cloud), evicting stale
                tracks via configurable TTLs.
              </li>
              <li>
                <strong>Event-Driven Push over WebSockets / SSE:</strong> Replace 1&nbsp;Hz{' '}
                <code className="mono">POST /</code> full-array re-decoding with sub-50ms delta
                pushes to connected AR displays, decoupling observer IMU/GPS sensor fusion on the
                mobile device (ARKit GeoTracking / CoreLocation + Kalman filtering) from radio
                reception.
              </li>
              <li>
                <strong>Ellipsoidal WGS84 → ECEF → ENU Tangent Math:</strong> Project vessel
                positions onto a true East-North-Up local tangent plane with continuous angular
                subtense marker scaling and course-over-ground dead reckoning.
              </li>
            </ul>

            <div className="btn-row" style={{ marginTop: '1.75rem' }}>
              <Link href="/demo/" id="eng-cta-demo" className="btn-primary">
                Compare 2018 vs. ENU Math Live in the Demo →
              </Link>
              <Link href="/about/" id="eng-cta-about" className="btn-secondary">
                About Baseem Missaghi
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
