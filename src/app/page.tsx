import React from 'react';
import Link from 'next/link';
import { HeroPelorusScene } from '@/components/HeroPelorusScene';
import { HorizonCorrelationProblem } from '@/components/HorizonCorrelationProblem';
import { ManimFigure } from '@/components/ManimFigure';
import styles from './page.module.css';

const EXHIBITION_CHAPTERS = [
  {
    num: 'I',
    href: '/story/',
    title: 'The Origin Story',
    summary:
      'How a 24-line harbor text parser begun in Honolulu on April 16, 2018 grew into a portable VHF-to-AR field prototype—and launched an engineering career.',
    artifact: 'b917d1b → 5079979',
  },
  {
    num: 'II',
    href: '/architecture/',
    title: 'Inside the Machine & Technical Dossier',
    summary:
      'Six-stage interactive system pipeline with Recruiter, Developer, and Senior Engineer lenses, Spherical Mercator proofs, and a complete architectural dossier.',
    artifact: 'AIS_Decoder.js · lib.js',
  },
  {
    num: 'III',
    href: '/engineering/',
    title: 'Engineering Challenges & Evolution',
    summary:
      'Four deep case studies—168-bit !AIVDM unpacking, 64,119-record country sharding on a 1 GHz Pi Zero W, outdoor AR scaling, and honest 2018-vs-today code critiques.',
    artifact: 'data/index.js · test.js',
  },
  {
    num: 'IV',
    href: '/demo/',
    title: 'Interactive AIS-AR Laboratory',
    summary:
      'Live browser simulation executing a faithful TypeScript port of the original 2018 coordinate and Haversine engine against synthetic Honolulu Harbor !AIVDM traffic.',
    artifact: 'Synthetic ITU-R M.1371',
  },
  {
    num: 'V',
    href: '/history/',
    title: '425-Commit Historical Record',
    summary:
      'Month-by-month commit cadence, branch forensics across master, rpi, and workshop, and the multi-year lineage leading to Cyclebyte’s Conspectus and Spectavi.',
    artifact: '3 Branches · 10 Months',
  },
  {
    num: 'VI',
    href: '/about/',
    title: 'The Engineer Behind the Instrument',
    summary:
      'Baseem Missaghi’s trajectory from clinical data systems and Apple Retail leadership to embedded maritime AR, DevOps, and Cyclebyte—plus hiring details.',
    artifact: 'Cyclebyte · @ba5eem',
  },
];

export default function HomePage() {
  return (
    <>
      {/* 01 — THE OPENING EXPERIENCE */}
      <section className={`surface-dark ${styles.heroSection}`}>
        <div className="container">
          <div className={styles.heroGrid}>
            <div className={styles.heroCopy}>
              <h1>Sighting the invisible sea.</h1>
              <p className={styles.heroLead}>
                Every few seconds, ships across a harbor broadcast binary position packets over
                162&nbsp;MHz marine radio. Yet to a lookout standing watch on deck, the horizon
                remains an unlabeled wall of steel and haze.
              </p>
              <p className={styles.heroSub}>
                Originally engineered in 2018–2019 as <code className="mono">logreader</code>—Baseem
                Missaghi&rsquo;s first major software project—<strong>Pelorus</strong> fused live
                VHF transponder streams, Spherical Mercator geometry, and mobile Augmented Reality
                so watchstanders could read the horizon directly.
              </p>

              <div className="btn-row">
                <Link href="/demo/" id="hero-cta-launch-demo" className="btn-primary">
                  Launch Interactive Simulation →
                </Link>
                <Link href="/story/" id="hero-cta-read-story" className="btn-secondary">
                  Read the Origin Story
                </Link>
              </div>
            </div>

            <div className={styles.heroStage}>
              <HeroPelorusScene />
            </div>
          </div>

          <dl className="meta-datum-strip">
            <div>
              <dt>Archival Repository</dt>
              <dd>ba5eem/logreader (master · rpi · workshop)</dd>
            </div>
            <div>
              <dt>Historical Window</dt>
              <dd>Apr 16, 2018 – Jan 12, 2019 (425 commits)</dd>
            </div>
            <div>
              <dt>Offline Vessel Registry</dt>
              <dd>64,119 MMSIs across 14 ITU country shards</dd>
            </div>
            <div>
              <dt>Edge Hardware</dt>
              <dd>dAISy Dual-Channel VHF + Raspberry Pi Zero W</dd>
            </div>
          </dl>
        </div>
      </section>

      {/* 03 — THE PROBLEM */}
      <section className="surface-vellum section-pad">
        <div className="container">
          <div className="editorial-split">
            <div>
              <h2>Why a lookout on the bridge wing still had to guess.</h2>
            </div>
            <div>
              <p>
                Commercial and naval vessels carry <strong>Automatic Identification System (AIS)</strong>{' '}
                transponders that broadcast GPS coordinates, speed, and heading over VHF radio. On a
                2D chartplotter inside a darkened navigation room, every contact is neatly plotted.
              </p>
              <p>
                Walk outside onto the bridge wing in heavy harbor traffic, however, and that clarity
                vanishes. Five white hulls sit within three degrees of each other against ocean
                glare. Translating a scrolling latitude/longitude table into{' '}
                <em>&ldquo;which hull right in front of us is making 12 knots toward the channel?&rdquo;</em>{' '}
                demanded constant mental trigonometry over voice circuits.
              </p>
            </div>
          </div>
        </div>

        <div className="container">
          <HorizonCorrelationProblem />
        </div>
      </section>

      {/* GEOMETRIC THESIS PREVIEW */}
      <section className="surface-dark section-pad">
        <div className="container">
          <div className="editorial-split">
            <div>
              <h2>Turning radio bytes into meter-space sightlines.</h2>
              <p>
                What began on Day&nbsp;1 as a Node.js script parsing malformed harbor text dumps
                evolved within six weeks into a real-time spatial middleware server. A USB{' '}
                <code className="mono">dAISy</code> VHF receiver fed raw 6-bit{' '}
                <code className="mono">!AIVDM</code> frames into a pocket Raspberry Pi Zero W,
                unrolling curved WGS84 coordinates onto a local tangent plane aligned with an
                iPhone&rsquo;s Augmented Reality camera.
              </p>
              <div className="btn-row" style={{ marginTop: '1.5rem' }}>
                <Link href="/architecture/" id="home-cta-architecture" className="btn-primary">
                  Explore Inside the Machine →
                </Link>
                <Link href="/engineering/" id="home-cta-engineering" className="btn-secondary">
                  Read the 4 Case Studies
                </Link>
              </div>
            </div>

            <div>
              <ManimFigure
                id="home-manim-mercator"
                videoSrc="/media/mercator-to-ar.mp4"
                posterSrc="/media/mercator-to-ar-poster.png"
                title="PRE-RENDERED MATHEMATICAL PROOF · _latLongToMerc() → transformPointToAR()"
                caption="Curved Oahu coordinates (21.3081°N, -157.8090°W) projected via Spherical Mercator into ViroReact meter-space (Δx = +570.8m, z = -455.0m), negating Z so True North aligns with the AR camera's forward ray."
              />
            </div>
          </div>
        </div>
      </section>

      {/* EXHIBITION CHAPTER SCHEDULE */}
      <section className="surface-vellum section-pad">
        <div className="container">
          <div className={styles.scheduleIntro}>
            <h2>Explore the engineering monograph.</h2>
            <p>
              This website is not advertising a commercial log-processing SaaS. It is an archival
              investigation of how a self-driven engineer tackled RF hardware, binary protocols,
              offline data sharding, and spatial math during his first major software project—and
              how those lessons matured over the years that followed.
            </p>
          </div>

          <div className={styles.chapterLedger}>
            {EXHIBITION_CHAPTERS.map((ch) => (
              <Link
                key={ch.href}
                href={ch.href}
                id={`home-chapter-${ch.num.toLowerCase()}`}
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
              </Link>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
