import React, { useEffect, useState } from 'react';
import { ARCHITECTURE_STAGES } from '@/data/historicalArchive';
import { precision, transformPointToAR, transformPointToENU } from '@/lib/pelorusEngine';
import { RichText } from './RichText';
import styles from './ArchitectureExplorer.module.css';

type AudienceLens = 'recruiter' | 'developer' | 'senior';

export function ArchitectureExplorer() {
  const [selectedStageId, setSelectedStageId] = useState<string>(ARCHITECTURE_STAGES[4].id);
  const [lens, setLens] = useState<AudienceLens>('developer');
  const [testLat, setTestLat] = useState<number>(21.3081);
  const [pulseIndex, setPulseIndex] = useState<number>(0);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setPulseIndex((prev) => (prev + 1) % ARCHITECTURE_STAGES.length);
    }, 950);
    return () => window.clearInterval(timer);
  }, []);

  const currentIdx = Math.max(
    0,
    ARCHITECTURE_STAGES.findIndex((s) => s.id === selectedStageId)
  );
  const stage = ARCHITECTURE_STAGES[currentIdx] ?? ARCHITECTURE_STAGES[0];

  const stepStage = (delta: number) => {
    const nextIdx =
      (currentIdx + delta + ARCHITECTURE_STAGES.length) % ARCHITECTURE_STAGES.length;
    setSelectedStageId(ARCHITECTURE_STAGES[nextIdx].id);
  };

  // Live Mercator vs ENU scale distortion demonstration for a 0.01° East offset
  const mercOffset = transformPointToAR(testLat, -157.799, testLat, -157.809);
  const enuOffset = transformPointToENU(testLat, -157.799, testLat, -157.809);
  const mercAbs = Math.abs(mercOffset.x);
  const enuAbs = Math.abs(enuOffset.x);
  const stretchPct = precision(((mercAbs - enuAbs) / Math.max(enuAbs, 1)) * 100, 2);

  const maxBarRef = 1150;
  const mercPct = Math.min(100, (mercAbs / maxBarRef) * 100);
  const enuPct = Math.min(100, (enuAbs / maxBarRef) * 100);

  return (
    <div className={styles.root}>
      {/* Audience Depth Switcher */}
      <div className={styles.controlHeader}>
        <div>
          <strong className={styles.controlTitle}>Select Technical Depth Lens</strong>
          <p className={styles.controlHint}>
            Inspect every subsystem from career impact, implementation mechanics, or architectural
            trade-offs.
          </p>
        </div>

        <div className="segmented-control" role="group" aria-label="Technical explanation depth">
          <button
            type="button"
            id="arch-lens-recruiter"
            className="segmented-btn"
            aria-pressed={lens === 'recruiter'}
            onClick={() => setLens('recruiter')}
          >
            Recruiter
          </button>
          <button
            type="button"
            id="arch-lens-developer"
            className="segmented-btn"
            aria-pressed={lens === 'developer'}
            onClick={() => setLens('developer')}
          >
            Developer
          </button>
          <button
            type="button"
            id="arch-lens-senior"
            className="segmented-btn"
            aria-pressed={lens === 'senior'}
            onClick={() => setLens('senior')}
          >
            Senior Engineer
          </button>
        </div>
      </div>

      {/* Interactive 6-Stage Pipeline Rail */}
      <div className={styles.pipelineRail} role="tablist" aria-label="System pipeline stages">
        {ARCHITECTURE_STAGES.map((s, idx) => {
          const active = s.id === stage.id;
          return (
            <button
              key={s.id}
              type="button"
              role="tab"
              id={`arch-stage-tab-${s.id}`}
              aria-selected={active}
              className={`${styles.stageTab} ${active ? styles.stageTabActive : ''}`}
              onClick={() => setSelectedStageId(s.id)}
            >
              {idx === pulseIndex && (
                <span className={styles.stagePulseDot} title="Live packet stage flow" />
              )}
              <span className={`mono ${styles.stageIndex}`}>{s.index}</span>
              <span className={styles.stageName}>{s.name}</span>
              <span className={`mono ${styles.stageMod}`}>{s.hardwareOrModule.split('·')[0]}</span>
            </button>
          );
        })}
      </div>

      {/* Selected Stage Deep-Dive Panel */}
      <div className={`instrument-frame ${styles.detailPanel}`} role="tabpanel">
        <div className={styles.detailTopNav}>
          <div className={`mono ${styles.modulePath}`}>{stage.hardwareOrModule}</div>
          <div className={styles.stepBtns}>
            <button
              type="button"
              id="arch-prev-stage"
              className={`mono ${styles.stepBtn}`}
              onClick={() => stepStage(-1)}
            >
              ← Prev Stage
            </button>
            <button
              type="button"
              id="arch-next-stage"
              className={`mono ${styles.stepBtn}`}
              onClick={() => stepStage(1)}
            >
              Next Stage →
            </button>
          </div>
        </div>

        <div className={styles.detailGrid}>
          <div className={styles.narrativeCol}>
            <h3 className={styles.detailHeading}>
              {stage.index} — {stage.name}
            </h3>

            <div className={styles.ioStrip}>
              <div className={styles.ioBox}>
                <span className={styles.ioLabel}>INBOUND</span>
                <span className="mono">{stage.inputArtifact}</span>
              </div>
              <span className={styles.ioArrow} aria-hidden="true">
                →
              </span>
              <div className={styles.ioBox}>
                <span className={styles.ioLabel}>OUTBOUND</span>
                <span className="mono">{stage.outputArtifact}</span>
              </div>
            </div>

            <div className={styles.lensCard}>
              {lens === 'recruiter' && (
                <>
                  <strong className={styles.lensBadge}>What This Demonstrates</strong>
                  <p>
                    <RichText text={stage.recruiterSummary} />
                  </p>
                </>
              )}
              {lens === 'developer' && (
                <>
                  <strong className={styles.lensBadge}>How Information Moves</strong>
                  <p>
                    <RichText text={stage.developerExplanation} />
                  </p>
                </>
              )}
              {lens === 'senior' && (
                <>
                  <strong className={styles.lensBadge}>
                    2018 Engineering Decisions &amp; Trade-Offs
                  </strong>
                  <p>
                    <RichText text={stage.seniorTradeoffs} />
                  </p>
                </>
              )}
            </div>

            {stage.id === 'mercator-ar' && (
              <div className={styles.mathBench}>
                <div className={styles.benchTop}>
                  <label htmlFor="arch-lat-slider" className="mono">
                    TEST LATITUDE: {testLat.toFixed(1)}°N{' '}
                    {Math.abs(testLat - 21.3) < 1.5 ? '(Oahu)' : ''}
                  </label>
                  <span className="mono" style={{ color: 'var(--signal-brass)' }}>
                    sec(φ) stretch: +{stretchPct}%
                  </span>
                </div>
                <input
                  id="arch-lat-slider"
                  type="range"
                  min={0}
                  max={65}
                  step={0.5}
                  value={testLat}
                  onInput={(e) => setTestLat(Number((e.target as HTMLInputElement).value))}
                  onChange={(e) => setTestLat(Number(e.target.value))}
                  className={styles.latSlider}
                />
                <div className={`mono ${styles.benchBars}`}>
                  <div className={styles.benchBarRow}>
                    <span>
                      2018 _latLongToMerc Δx (constant cylindrical): {mercAbs.toFixed(1)} m
                    </span>
                    <div className={styles.benchBarTrack}>
                      <div
                        className={styles.benchBarFillMerc}
                        style={{ width: `${mercPct.toFixed(1)}%` }}
                      />
                    </div>
                  </div>
                  <div className={styles.benchBarRow}>
                    <span>
                      True ENU Tangent Δx (shrinks toward poles as cos φ): {enuAbs.toFixed(1)} m
                    </span>
                    <div className={styles.benchBarTrack}>
                      <div
                        className={styles.benchBarFillEnu}
                        style={{ width: `${enuPct.toFixed(1)}%` }}
                      />
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>

          <div className={styles.codeCol}>
            <div className={styles.codeHeader}>
              <span className="mono">SOURCE ARTIFACT · {stage.sourcePath}</span>
              <span className="mono" style={{ color: 'var(--signal-daisy)' }}>
                ba5eem/logreader (2018)
              </span>
            </div>
            <pre className="code-block">
              <code>{stage.sourceExcerpt}</code>
            </pre>
          </div>
        </div>
      </div>
    </div>
  );
}
