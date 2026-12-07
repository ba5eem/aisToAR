import React from 'react';
import { AppLink } from '@/lib/router';
import { LiveAisHudDemo } from '@/components/LiveAisHudDemo';
import { HorizonCorrelationProblem } from '@/components/HorizonCorrelationProblem';
import { HeroPelorusScene } from '@/components/HeroPelorusScene';
import { ManimFigure } from '@/components/ManimFigure';
import styles from './page.module.css';

const EXPLORATION_CHAPTERS = [
  {
    num: '01',
    href: '/architecture/',
    title: 'Architecture & Technical Dossier',
    summary:
      'Step through my 6-stage RF-to-AR pipeline with Recruiter, Developer, and Senior Engineer lenses, live Mercator latitude distortion math, and my full 2018 tech stack.',
    artifact: 'AIS_Decoder.js · lib.js',
  },
  {
    num: '02',
    href: '/engineering/',
    title: 'Engineering Challenges & How I Evolved',
    summary:
      'Four technical deep-dives—168-bit !AIVDM unpacking, sharding 64,119 ships for a 1 GHz Raspberry Pi Zero W, outdoor AR perspective scaling, and honest 2018-vs-today code diffs.',
    artifact: 'data/index.js · test.js',
  },
  {
    num: '03',
    href: '/history/',
    title: '425-Commit History & Lineage',
    summary:
      'Interactive commit cadence across master, rpi, and workshop (Apr 2018 – Jan 2019), and how this first project led to my current Cyclebyte platforms (Conspectus & Spectavi).',
    artifact: '3 Branches · 425 Commits',
  },
  {
    num: '04',
    href: '/about/',
    title: 'About Me & Hire Me',
    summary:
      'My path from Apple Retail leadership and clinical systems into embedded maritime AR, DevOps, cloud infrastructure, and Cyclebyte—plus how to reach me directly.',
    artifact: 'Cyclebyte · @ba5eem',
  },
];

export default function HomePage() {
  return (
    <>
      {/* ABOVE THE FOLD: 5-SECOND HOOK + 3D MERCATOR METER STAGE + FULL CONSOLE SIMULATOR */}
      <section className={`surface-dark ${styles.heroSection}`}>
        <div className="container">
          <div className={styles.heroHeader}>
            <div className={styles.heroTitleBlock}>
              <h1>AIS-to-AR: Live ship radio to Augmented Reality.</h1>
              <p className={styles.heroLead}>
                My first major software project (originally <code className="mono">logreader</code>,
                2018–2019). I wired a 162&nbsp;MHz USB VHF radio receiver to a Raspberry Pi, decoded
                live ship transponders, and projected each vessel&rsquo;s name, range, and heading
                onto an iPhone AR camera.
              </p>
            </div>

            <div className={styles.heroQuickActions}>
              <div className={styles.flowPills} aria-label="Three-step data pipeline">
                <span className="mono">1. 162 MHz !AIVDM</span>
                <span className={styles.flowArrow} aria-hidden="true">→</span>
                <span className="mono">2. Mercator (x, -z)</span>
                <span className={styles.flowArrow} aria-hidden="true">→</span>
                <span className="mono">3. iPhone AR HUD</span>
              </div>
              <div className="btn-row">
                <AppLink href="/architecture/" id="hero-cta-architecture" className="btn-secondary">
                  How It Works →
                </AppLink>
              </div>
            </div>
          </div>

          {/* 1. 3D MERCATOR METER STAGE IMMEDIATELY ABOVE THE FOLD */}
          <div id="hero-3d-stage" className={styles.stageMount}>
            <HeroPelorusScene />
          </div>

          {/* 2. FULL INTERACTIVE RECEIVER + IPHONE AR VIEWFINDER SIMULATOR */}
          <div className={styles.consoleIntro}>
            <h2>Interactive 162 MHz Receiver &amp; iPhone AR Console</h2>
            <p>
              Pan the camera bearing, spawn synthetic <code className="mono">!AIVDM</code> ships,
              and toggle my 2018 <code className="mono">lib.js</code> math against Modern ENU.
            </p>
          </div>
          <div id="live-simulator" className={styles.simulatorMount}>
            <LiveAisHudDemo />
          </div>

          <dl className="meta-datum-strip">
            <div>
              <dt>Original Repository</dt>
              <dd>ba5eem/logreader (master · rpi · workshop)</dd>
            </div>
            <div>
              <dt>Development Window</dt>
              <dd>Apr 16, 2018 – Jan 12, 2019 (425 commits)</dd>
            </div>
            <div>
              <dt>Offline Vessel Registry</dt>
              <dd>64,119 MMSIs across 14 ITU country shards</dd>
            </div>
            <div>
              <dt>Field Hardware</dt>
              <dd>dAISy Dual-Channel VHF + Raspberry Pi Zero W</dd>
            </div>
          </dl>
        </div>
      </section>

      {/* THE PROBLEM I BUILT THIS TO SOLVE */}
      <section className="surface-vellum section-pad">
        <div className="container">
          <div className="editorial-split">
            <div>
              <h2>Why I built it: bridging the lookout&rsquo;s gap.</h2>
            </div>
            <div>
              <p>
                Ships continuously broadcast their GPS coordinates, speed, and heading over VHF
                marine radio using the <strong>Automatic Identification System (AIS)</strong>. Inside
                a navigation room, every vessel appears on a 2D chartplotter.
              </p>
              <p>
                Out on a bridge wing or harbor pier, five white hulls sit within three degrees of
                each other against ocean glare. Translating a scrolling latitude/longitude table into{' '}
                <em>&ldquo;which hull in front of me is making 12 knots toward the channel?&rdquo;</em>{' '}
                meant constant mental guesswork. Try the toggle below to feel the difference:
              </p>
            </div>
          </div>
        </div>

        <div className="container">
          <HorizonCorrelationProblem />
        </div>
      </section>

      {/* INTERACTIVE MATHEMATICAL PROOF */}
      <section className="surface-dark section-pad">
        <div className="container">
          <div className="editorial-split">
            <div>
              <h2>Turning curved earth coordinates into 3D AR meters.</h2>
              <p>
                To place floating labels onto real ships kilometers away, I projected both the
                vessel and the observer&rsquo;s GPS coordinates through Spherical Mercator meters (
                <code className="mono">_latLongToMerc</code>), subtracted the observer origin, and
                negated North into <code className="mono">-Z</code> to match ARKit / ViroReact&rsquo;s
                right-handed camera space.
              </p>
              <p>
                Step through the four derivation stages on the right—or scrub the timeline slider—to
                inspect the exact coordinate math verified in my July 2018 Mocha suite (
                <code className="mono">test/test.js</code>).
              </p>
              <div className="btn-row" style={{ marginTop: '1.5rem' }}>
                <AppLink href="/architecture/" id="home-cta-architecture" className="btn-primary">
                  Explore Inside the Machine →
                </AppLink>
                <AppLink href="/engineering/" id="home-cta-engineering" className="btn-secondary">
                  Read My 4 Case Studies
                </AppLink>
              </div>
            </div>

            <div>
              <ManimFigure
                id="home-manim-mercator"
                scene="mercator-to-ar"
                title="INTERACTIVE MATHEMATICAL PROOF · _latLongToMerc() → transformPointToAR()"
                caption="Curved Oahu coordinates (21.3081°N, -157.8090°W) projected via Spherical Mercator into ViroReact meter-space (Δx = +570.85m, z = -455.01m), negating Z so True North aligns with the AR camera's forward ray."
              />
            </div>
          </div>
        </div>
      </section>

      {/* DEEPER ENGINEERING CHAPTERS */}
      <section className="surface-vellum section-pad">
        <div className="container">
          <div className={styles.scheduleIntro}>
            <h2>Go deeper into the code and engineering decisions.</h2>
            <p>
              This isn&rsquo;t a product pitch—it&rsquo;s a transparent engineering exhibition of my
              first major codebase, including the real hardware constraints I hit, the early bugs I
              still keep visible, and how I architect telemetry systems today.
            </p>
          </div>

          <div className={styles.chapterLedger}>
            {EXPLORATION_CHAPTERS.map((ch) => (
              <AppLink
                key={ch.href}
                href={ch.href}
                id={`home-chapter-${ch.num}`}
                className={styles.chapterRow}
              >
                <span className={`mono ${styles.chapterNum}`}>{ch.num}</span>
                <div className={styles.chapterMain}>
                  <h3>{ch.title}</h3>
                  <p>{ch.summary}</p>
                </div>
                <div className={styles.chapterRight}>
                  <span className={`mono ${styles.chapterArtifact}`}>{ch.artifact}</span>
                  <span className={styles.chapterArrow} aria-hidden="true">
                    →
                  </span>
                </div>
              </AppLink>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
