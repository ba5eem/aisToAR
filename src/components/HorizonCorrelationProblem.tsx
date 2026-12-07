import React, { useEffect, useState } from 'react';
import styles from './HorizonCorrelationProblem.module.css';

interface HorizonShip {
  id: string;
  screenX: number; // % across horizon
  bearingDeg: number;
  mmsi: string;
  latLonText: string;
  rawHdgText: string;
  name: string;
  rangeMi: number;
  speedKt: number;
  heading: string;
  status: string;
  tierColor: string;
  tierName: string;
  arMeters: string;
  shardLabel: string;
}

const HORIZON_SHIPS: HorizonShip[] = [
  {
    id: 'h1',
    screenX: 16,
    bearingDeg: 128,
    mmsi: '368120450',
    latLonText: '21.2820° -157.8929°',
    rawHdgText: '062°',
    name: 'CATAMARAN HOKU',
    rangeMi: 1.85,
    speedKt: 9.2,
    heading: 'ENE',
    status: 'Under way sailing',
    tierColor: '#C99A49',
    tierName: 'distanceMid',
    arMeters: 'x: -1614m, z: +2425m',
    shardLabel: 'data/368.js (US)',
  },
  {
    id: 'h2',
    screenX: 37,
    bearingDeg: 144,
    mmsi: '993692030',
    latLonText: '21.3007° -157.8802°',
    rawHdgText: '511',
    name: 'HNL HARBOR BUOY',
    rangeMi: 0.26,
    speedKt: 0.0,
    heading: 'N/A',
    status: 'Aid to Navigation',
    tierColor: '#2EC47A',
    tierName: 'distanceNear',
    arMeters: 'x: -200m, z: +345m',
    shardLabel: 'data/mmsi_db.js (Aid)',
  },
  {
    id: 'h3',
    screenX: 58,
    bearingDeg: 161,
    mmsi: '367400210',
    latLonText: '21.2990° -157.8738°',
    rawHdgText: '338°',
    name: 'TUG MALAMA',
    rangeMi: 0.48,
    speedKt: 11.8,
    heading: 'NNW (Inbound)',
    status: 'Inbound channel transit',
    tierColor: '#E05A3A',
    tierName: 'distanceNear',
    arMeters: 'x: +512m, z: +534m',
    shardLabel: 'data/367.js (US)',
  },
  {
    id: 'h4',
    screenX: 81,
    bearingDeg: 179,
    mmsi: '538009112',
    latLonText: '21.2713° -157.8599°',
    rawHdgText: '270°',
    name: 'PACIFIC HORIZON',
    rangeMi: 2.55,
    speedKt: 0.1,
    heading: 'W',
    status: 'At anchor',
    tierColor: '#4B9CD3',
    tierName: 'distanceFar',
    arMeters: 'x: +2058m, z: +3617m',
    shardLabel: 'data/538.js (MH)',
  },
];

// Unsorted order on the below-deck AIS receiver console
const TABLE_ORDER = ['h4', 'h3', 'h2', 'h1'];

export function HorizonCorrelationProblem() {
  const [fused, setFused] = useState<boolean>(false);
  const [pickedId, setPickedId] = useState<string | null>(null);
  const [waveTick, setWaveTick] = useState<number>(0);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setWaveTick((prev) => (prev + 1) % 360);
    }, 100);
    return () => window.clearInterval(timer);
  }, []);

  const pickedShip = HORIZON_SHIPS.find((s) => s.id === pickedId);

  return (
    <div className={`instrument-frame ${styles.wrapper}`}>
      <div className={styles.topBar}>
        <div>
          <strong className={styles.barTitle}>
            Bridge-Wing Correlation Experiment — Mamala Bay Sector (120°–190°)
          </strong>
          <p className={styles.barPrompt}>
            Task: Click the silhouette on the horizon that is inbound toward the channel at{' '}
            <strong className="mono">11.8 knots</strong> within 0.5 miles.
          </p>
        </div>

        <div className="segmented-control" role="group" aria-label="Display fusion mode">
          <button
            type="button"
            id="problem-mode-unfused"
            className="segmented-btn"
            aria-pressed={!fused}
            onClick={() => setFused(false)}
          >
            Without Fusion (Split Console)
          </button>
          <button
            type="button"
            id="problem-mode-fused"
            className="segmented-btn"
            aria-pressed={fused}
            onClick={() => setFused(true)}
          >
            With AIS-to-AR
          </button>
        </div>
      </div>

      {/* Optical Horizon Window */}
      <div className={styles.horizonWindow}>
        <div className={styles.degreeScale} aria-hidden="true">
          <span>120° SE</span>
          <span>140°</span>
          <span>160° SSE</span>
          <span>180° S</span>
        </div>

        <div className={styles.skyGradient}>
          {HORIZON_SHIPS.map((ship, idx) => {
            const isSelected = pickedId === ship.id;
            const driftPct =
              ship.speedKt > 1
                ? Math.sin(((waveTick + idx * 45) / 60) * Math.PI * 2) * (ship.speedKt * 0.14)
                : 0;
            const liveX = ship.screenX + driftPct;

            return (
              <button
                key={ship.id}
                type="button"
                id={`horizon-hull-${ship.id}`}
                className={`${styles.shipBtn} ${isSelected ? styles.shipSelected : ''}`}
                style={{ left: `${liveX.toFixed(2)}%` }}
                onClick={() => setPickedId(ship.id)}
                aria-label={
                  fused
                    ? `${ship.name}, ${ship.rangeMi} miles, ${ship.speedKt} knots`
                    : `Unlabeled vessel silhouette at optical bearing ${ship.bearingDeg} degrees`
                }
              >
                {fused && (
                  <div className={styles.arCallout} style={{ borderColor: ship.tierColor }}>
                    <span className={styles.arName}>
                      {isSelected ? '◉ ' : ''}
                      {ship.name}
                    </span>
                    <span className="mono" style={{ color: ship.tierColor }}>
                      {ship.rangeMi} mi · {ship.speedKt} kt
                    </span>
                    <span className={`mono ${styles.arSub}`}>{ship.heading}</span>
                  </div>
                )}

                {fused && (
                  <span
                    className={styles.arStalk}
                    style={{ backgroundColor: ship.tierColor }}
                    aria-hidden="true"
                  />
                )}

                <svg
                  width="58"
                  height="26"
                  viewBox="0 0 58 26"
                  fill="none"
                  className={styles.hullSvg}
                  aria-hidden="true"
                >
                  <path
                    d="M4 19L10 24H48L54 18H39V11H27V7H23V11H16V19H4Z"
                    fill={fused || isSelected ? '#EDEAE2' : '#6A7B8C'}
                    fillOpacity={fused || isSelected ? 0.94 : 0.7}
                  />
                  {(fused || isSelected) && (
                    <circle cx="29" cy="17" r="4" stroke={ship.tierColor} strokeWidth="2" />
                  )}
                </svg>

                {!fused && (
                  <span className={`mono ${styles.unknownLabel}`}>
                    {isSelected ? `◉ Bearing ${ship.bearingDeg}°` : 'Contact ?'}
                  </span>
                )}
              </button>
            );
          })}
        </div>
        <div className={styles.seaSurface} />
      </div>

      {/* Below-Deck Console Table vs Diagnostic Feedback */}
      <div className={styles.consoleSection}>
        {!fused ? (
          <div className={styles.splitGrid}>
            <div>
              <div className={`mono ${styles.tableCaption}`}>
                BELOW-DECK AIS RECEIVER TABLE (UNSORTED — CLICK A HULL OR ROW)
              </div>
              <table className={styles.rawTable}>
                <thead>
                  <tr>
                    <th>MMSI</th>
                    <th>LAT / LON</th>
                    <th>SOG</th>
                    <th>HDG</th>
                  </tr>
                </thead>
                <tbody>
                  {TABLE_ORDER.map((id) => {
                    const s = HORIZON_SHIPS.find((x) => x.id === id)!;
                    const selected = pickedId === s.id;
                    return (
                      <tr
                        key={s.id}
                        id={`horizon-row-${s.id}`}
                        className={`${styles.tableRowBtn} ${selected ? styles.tableRowSelected : ''}`}
                        onClick={() => setPickedId(s.id)}
                      >
                        <td className="mono">{s.mmsi}</td>
                        <td className="mono">{s.latLonText}</td>
                        <td className="mono">{s.speedKt.toFixed(1)} kt</td>
                        <td className="mono">{s.rawHdgText}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            <div className={styles.feedbackBox}>
              {!pickedShip ? (
                <p>
                  <strong>Click any hull on the horizon above.</strong> Without coordinate
                  projection and MMSI resolution, a lookout sees grey hulls on the water while raw
                  latitude/longitude numbers scroll on a separate display inside the bridge.
                </p>
              ) : pickedShip.id === 'h3' ? (
                <p>
                  <strong style={{ color: 'var(--signal-daisy)' }}>
                    Correct — that is {pickedShip.name} (MMSI {pickedShip.mmsi}).
                  </strong>{' '}
                  Notice you had to guess or mentally convert <code className="mono">21.2990°N</code>{' '}
                  relative to your own GPS coordinate. Click <strong>With AIS-to-AR</strong> above
                  to see how my <code className="mono">transformPointToAR()</code> eliminates that
                  gap.
                </p>
              ) : (
                <p>
                  <strong style={{ color: 'var(--signal-vermilion)' }}>
                    Misidentified contact:
                  </strong>{' '}
                  You clicked <strong>{pickedShip.name}</strong> ({pickedShip.status},{' '}
                  <span className="mono">{pickedShip.speedKt} kt</span> at{' '}
                  <span className="mono">{pickedShip.rangeMi} mi</span>). In heavy harbor traffic,
                  confusing an anchored ship or buoy (<code className="mono">993692030</code>) with
                  an 11.8-knot inbound vessel is the exact problem I built{' '}
                  <code className="mono">logreader</code> to solve.
                </p>
              )}
            </div>
          </div>
        ) : (
          <div className={styles.fusedSummary}>
            <p>
              <strong>Cognitive latency reduced to a single glance:</strong>{' '}
              <code className="mono">searchMmsiDB()</code> resolves numeric MMSIs into vessel names
              and harbor buoys (<code className="mono">993692030</code>),{' '}
              <code className="mono">colorCircle()</code> highlights sub-mile contacts in vermilion
              (<code className="mono">distanceNear</code>), and{' '}
              <code className="mono">transformPointToAR()</code> pins each telemetry card directly
              onto its visual bearing.
            </p>
            <div className={`mono ${styles.fusedDetailBar}`}>
              {pickedShip ? (
                <span>
                  SELECTED TARGET: <strong>{pickedShip.name}</strong> (MMSI {pickedShip.mmsi}) ·{' '}
                  {pickedShip.shardLabel} · AR({pickedShip.arMeters}) · {pickedShip.tierName}
                </span>
              ) : (
                <span>
                  Click any labeled ship above to inspect its resolved ITU shard and projected AR
                  meters.
                </span>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
