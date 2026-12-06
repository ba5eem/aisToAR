import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { OPEN_AUTHOR_PROMPTS } from '@/data/historicalArchive';
import { RichText } from '@/components/RichText';
import styles from './story.module.css';

export const metadata: Metadata = {
  title: 'The Origin Story — From Logreader to Maritime AR',
  description:
    'How Baseem Missaghi’s first major programming project began on April 16, 2018 in Honolulu and evolved from a 24-line log parser into a VHF-to-AR maritime sighting prototype.',
};

export default function StoryPage() {
  return (
    <>
      <header className="monograph-header">
        <div className="container">
          <h1>Why it was called Logreader—and how it outgrew its name.</h1>
          <p className="lead">
            Every experienced engineer has one foundational repository where textbook exercises gave
            way to uncooperative hardware, messy real-world telemetry, and end-to-end ownership. For
            Baseem Missaghi, that repository was <code className="mono">ba5eem/logreader</code>.
          </p>
          <dl className="meta-datum-strip">
            <div>
              <dt>First Commit</dt>
              <dd>b917d1b · April 16, 2018 (07:46 HST)</dd>
            </div>
            <div>
              <dt>Setting</dt>
              <dd>Honolulu, Oʻahu &amp; Lanaʻi Channel</dd>
            </div>
            <div>
              <dt>Prototype Designation</dt>
              <dd>AISHUD (AIS Heads-Up Display)</dd>
            </div>
          </dl>
        </div>
      </header>

      {/* ACT I: BEFORE THE FIRST COMMIT */}
      <section className="surface-vellum section-pad">
        <div className="container">
          <div className="editorial-split">
            <div>
              <h2>From human interfaces to raw harbor bytes.</h2>
            </div>
            <div>
              <p>
                Before writing software professionally, Baseem spent seven years coordinating
                clinical study data systems at Medtronic (2002–2009) and five years in leadership
                within Apple Retail (2012–2017), training teams and observing firsthand how ordinary
                people interact with mobile hardware. In late 2017, he completed the full-time
                JavaScript Engineering immersive at <strong>DevLeague</strong> in Honolulu.
              </p>
              <p>
                In March 2018, he joined the <strong>Applied Research Laboratory at the University
                of Hawaiʻi</strong> to prototype Augmented Reality tools for maritime situational
                awareness—while returning to DevLeague that summer as a part-time JavaScript
                instructor. The assignment sounded deceptively straightforward: help bridge
                watchstanders correlate ships visible on the water with Automatic Identification
                System (AIS) radio broadcasts using commercial off-the-shelf phones and portable
                receivers.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ACT II: DAY 1 FORENSICS */}
      <section className="surface-dark section-pad">
        <div className="container">
          <div className="editorial-split">
            <div>
              <h2>Day 1, 08:44 AM: The malformed log that named the repo.</h2>
              <p>
                Before physical USB VHF receivers were wired up, the only data on hand was a static
                3,008-line text file named <code className="mono">decoded.log</code>. At 09:07 AM on
                April 16, 2018 (<code className="mono">6154ed8</code>), Baseem wrote a 3-line Python
                file (<code className="mono">main.py</code>) to split the lines—and twenty-three
                minutes later switched to Node.js (<code className="mono">b77b798</code>).
              </p>
              <p>
                Inspecting <code className="mono">016dbac:decoded.log</code> in Git history reveals
                an immediate surprise: <strong>navigation buoys printed longitude first and latitude
                second</strong>, with variable space padding, whereas <strong>ship reports printed
                latitude first and longitude second</strong>!
              </p>
            </div>

            <div>
              <div className="instrument-frame" style={{ padding: '1.25rem' }}>
                <div className="mono" style={{ fontSize: '0.74rem', color: 'var(--text-muted-dark)', marginBottom: '0.55rem' }}>
                  HISTORICAL ARTIFACT · commit 016dbac (Apr 16, 2018) — Swapped Columns in decoded.log
                </div>
                <pre className="code-block">
                  <code>{`# Aid-to-Navigation lines printed LON (-157.93) BEFORE LAT (21.26):
993692044: PAPA HOTEL APP VAIS @; -157.939721667 21.2683333333
993692030: HONOLUL HBR ENT H   @; -157.880001667 21.2808066667

# Vessel position lines printed LAT (21.30) BEFORE LON (-157.87):
338926424: [unknown]; 21.3064566667 -157.871876667 1
367361970: [unknown]; 21.3128616667 -157.866031667 1`}</code>
                </pre>

                <div className="mono" style={{ fontSize: '0.74rem', color: 'var(--signal-brass)', margin: '1rem 0 0.5rem' }}>
                  DAY-1 WORKAROUND · b77b798:lib.js — Oahu Integer Degree Signatures
                </div>
                <pre className="code-block">
                  <code>{`for (i in eachLineArray) {
  let coords = parseInt(eachLineArray[i]);
  if (coords === 21)   { local.lat = Number(eachLineArray[i]); }
  if (coords === -157) { local.lng = Number(eachLineArray[i]); }
  if (coords === -158) { local.lng = Number(eachLineArray[i]); }
}`}</code>
                </pre>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ACT III: HARDWARE, PI ZERO W & COASTAL TRIALS */}
      <section className="surface-vellum section-pad">
        <div className="container">
          <div className="editorial-split">
            <div>
              <h2>Leaving the desk for Sand Island and Lanaʻi.</h2>
            </div>
            <div>
              <p>
                By mid-May 2018 (136 commits in a single month), static log files were left behind—even
                though the repository kept its humble <code className="mono">logreader</code> folder
                name. The software now discovered a dual-channel <strong>dAISy VHF receiver</strong>{' '}
                over USB serial, unpacked raw 6-bit <code className="mono">!AIVDM</code> radio
                payloads and <code className="mono">$GPRMC</code> GPS sentences, projected curved
                earth coordinates into local meter-space via Spherical Mercator, and served 3D
                marker payloads at 1&nbsp;Hz to a mobile <strong>ViroReact</strong> Augmented
                Reality client.
              </p>
              <p>
                Taking the system outdoors exposed every assumption that looks easy on localhost:
                laptops sleeping and dropping USB ports (<code className="mono">DAISY.md</code>),
                distant AR markers shrinking to sub-pixel specks or jumping with <code className="mono">0.000015°</code>{' '}
                GPS float noise (<code className="mono">dateTest.js:65</code>), and 64,119-record
                vessel name lookups stalling a 1&nbsp;GHz single-core{' '}
                <strong>Raspberry Pi Zero W</strong> configured as a battery-powered wireless access
                point (<code className="mono">setupPIE.js</code>, <code className="mono">rpi</code>{' '}
                branch).
              </p>
              <p>
                Across Summer and Autumn 2018, Baseem solved those bottlenecks one by one, co-authored
                five revisions of a 22-page formal technical report, delivered a live keynote
                demonstration in October 2018, and continued evolving spatial and sensor-ingestion
                software over subsequent years—culminating in Cyclebyte platforms such as{' '}
                <strong>Conspectus</strong> and <strong>Spectavi</strong>.
              </p>
            </div>
          </div>

          {/* Archival Boundary: Oral History Questions Reserved for Baseem */}
          <div className={styles.promptsSection}>
            <h3>Where Git History Ends — Oral History Questions Reserved for Baseem</h3>
            <p>
              In keeping with archival integrity, every date, commit SHA, and technical claim on
              this site is verified directly from repository evidence rather than fabricated
              nostalgia. Three firsthand field memories remain intentionally reserved for
              Baseem&rsquo;s own oral annotations:
            </p>
            <div className={styles.promptGrid}>
              {OPEN_AUTHOR_PROMPTS.map((item) => (
                <div key={item.id} className="vellum-plate">
                  <div className={`mono ${styles.promptContext}`}>{item.context}</div>
                  <p className={styles.promptQuestion}>
                    <RichText text={item.questionForBaseem} />
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div className="btn-row" style={{ marginTop: '2.5rem' }}>
            <Link href="/architecture/" id="story-next-architecture" className="btn-primary">
              Inspect Inside the Machine →
            </Link>
            <Link href="/history/" id="story-next-history" className="btn-secondary">
              Explore the 425-Commit Timeline
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
