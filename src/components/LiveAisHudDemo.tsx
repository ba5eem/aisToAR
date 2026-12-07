'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  buildSyntheticFleet,
  decodeAivdmSentence,
  encodeSyntheticType1Aivdm,
  OBSERVER_STATIONS,
  ObserverStation,
} from '@/lib/syntheticAis';
import {
  DecodedAisPacket,
  geo,
  LegacyAisHudObject,
  makeAisObj,
  resolveMmsiShard,
} from '@/lib/pelorusEngine';
import styles from './LiveAisHudDemo.module.css';

const TIER_COLORS: Record<string, string> = {
  distanceNear: '#E05A3A',
  distanceMid: '#C99A49',
  distanceFar: '#4B9CD3',
  distance4: '#7E8F9F',
};

const SPAWN_PRESET_NAMES = [
  { mmsi: '366990101', label: 'MV HALEAKALA', sog: 12.4 },
  { mmsi: '367990202', label: 'TUG KOA', sog: 8.9 },
  { mmsi: '368990303', label: 'RV MAHI', sog: 10.6 },
  { mmsi: '538990404', label: 'KUKUI EXPRESS', sog: 14.2 },
];

export function LiveAisHudDemo() {
  const [stationId, setStationId] = useState<string>(OBSERVER_STATIONS[0].id);
  const station: ObserverStation =
    OBSERVER_STATIONS.find((s) => s.id === stationId) ?? OBSERVER_STATIONS[0];

  const [azimuth, setAzimuth] = useState<number>(OBSERVER_STATIONS[0].defaultAzimuth);
  const [engineMode, setEngineMode] = useState<'legacy-2018' | 'modern-enu'>('legacy-2018');
  const [enforceThreeMileCull, setEnforceThreeMileCull] = useState<boolean>(true);
  const [running, setRunning] = useState<boolean>(true);
  const [elapsedSec, setElapsedSec] = useState<number>(0);
  const [customPackets, setCustomPackets] = useState<
    Array<{ pkt: DecodedAisPacket; customName: string }>
  >([]);
  const [selectedMmsi, setSelectedMmsi] = useState<string>('367400210');
  const [statusFeedback, setStatusFeedback] = useState<string>(
    'Drag the AR horizon or pan the Azimuth slider · Click any vessel to inspect its live !AIVDM decode'
  );

  // Drag-to-pan camera state directly on the AR Viewfinder
  const dragStartRef = useRef<{ x: number; startAzimuth: number } | null>(null);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const mql = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (mql.matches) {
      queueMicrotask(() => setRunning(false));
    }
    const onChange = (e: MediaQueryListEvent) => {
      if (e.matches) setRunning(false);
    };
    mql.addEventListener('change', onChange);
    return () => mql.removeEventListener('change', onChange);
  }, []);

  useEffect(() => {
    if (!running) return;
    const timer = window.setInterval(() => {
      setElapsedSec((prev) => prev + 1);
    }, 1000);
    return () => window.clearInterval(timer);
  }, [running]);

  const handleStationChange = (nextId: string) => {
    setStationId(nextId);
    const st = OBSERVER_STATIONS.find((s) => s.id === nextId);
    if (st) {
      setAzimuth(st.defaultAzimuth);
      setCustomPackets([]);
      setStatusFeedback(
        `Observer $GPRMC fix moved to ${st.label} (${st.lat.toFixed(4)}°N, ${st.lon.toFixed(4)}°W)`
      );
    }
  };

  const handleEngineMode = (nextMode: 'legacy-2018' | 'modern-enu') => {
    setEngineMode(nextMode);
    setStatusFeedback(
      nextMode === 'legacy-2018'
        ? 'Active math: Original 2018 lib.js Spherical Mercator (includes authentic if(hdg)/else-if(sog) speed quirk)'
        : 'Active math: Modern ENU local tangent plane (removes +7.35% Oahu Mercator stretch & restores speed)'
    );
  };

  const handleToggleCull = () => {
    setEnforceThreeMileCull((prev) => {
      const next = !prev;
      setStatusFeedback(
        next
          ? 'showDontShow(<3 mi) ON — distant vessels beyond 3 miles are hidden from the AR HUD'
          : 'showDontShow(<3 mi) OFF — all received vessels including TRADEWIND CORAL (3.65 mi) are shown'
      );
      return next;
    });
  };

  const handleToggleClock = () => {
    setRunning((prev) => {
      const next = !prev;
      setStatusFeedback(
        next ? 'Live 1 Hz VHF AIS broadcast stream resumed' : 'Simulation paused — inspect static frame values'
      );
      return next;
    });
  };

  const injectSyntheticVessel = () => {
    const preset = SPAWN_PRESET_NAMES[customPackets.length % SPAWN_PRESET_NAMES.length];
    const spreadDeg = ((customPackets.length % 3) - 1) * 14;
    const targetBearing = (azimuth + spreadDeg + 360) % 360;
    const angleRad = (targetBearing * Math.PI) / 180;
    const distDeg = 0.0075 + (customPackets.length % 3) * 0.0045;
    const lat = Number((station.lat + Math.cos(angleRad) * distDeg).toFixed(6));
    const lon = Number((station.lon + Math.sin(angleRad) * distDeg).toFixed(6));
    const mmsi = `${preset.mmsi.slice(0, 7)}${String(10 + customPackets.length).slice(-2)}`;
    const cog = Math.round((targetBearing + 95) % 360);

    const nmea = encodeSyntheticType1Aivdm({
      mmsi,
      lat,
      lon,
      sog: preset.sog,
      cog,
      hdg: cog,
      navStatusCode: 0,
      channel: customPackets.length % 2 === 0 ? 'A' : 'B',
    });
    const decoded = decodeAivdmSentence(nmea, 1542758400000 + elapsedSec * 1000);
    if (decoded.packet) {
      setCustomPackets((prev) => [
        { pkt: decoded.packet!, customName: preset.label },
        ...prev.slice(0, 3),
      ]);
      setSelectedMmsi(mmsi);
      setStatusFeedback(
        `Injected live !AIVDM contact ${preset.label} (MMSI ${mmsi}) directly ahead at ${targetBearing}°`
      );
    }
  };

  const fleet = useMemo(() => {
    const base = buildSyntheticFleet(station, elapsedSec).map((pkt) => ({
      pkt,
      customName: undefined as string | undefined,
    }));
    return [...customPackets, ...base];
  }, [station, elapsedSec, customPackets]);

  const projectedItems = useMemo(() => {
    return fleet.map(({ pkt, customName }, idx) => {
      const hudObj: LegacyAisHudObject = makeAisObj(
        { lat: station.lat, lon: station.lon },
        pkt,
        elapsedSec * fleet.length + idx,
        engineMode
      );
      if (customName) {
        hudObj.name = customName;
      }
      const bearingDeg = geo.bearing(station.lat, station.lon, pkt.lat, pkt.lon);
      const shardInfo = resolveMmsiShard(pkt.mmsi);
      return { pkt, hudObj, bearingDeg, shardInfo };
    });
  }, [fleet, station, elapsedSec, engineMode]);

  const visibleItems = enforceThreeMileCull
    ? projectedItems.filter((item) => item.hudObj.show)
    : projectedItems;

  const activeItem =
    projectedItems.find((i) => i.pkt.mmsi === selectedMmsi) ?? projectedItems[0];

  // Camera horizontal FOV = 96 degrees (-48 to +48 around current azimuth)
  const FOV_HALF = 48;
  const relativeAngle = (targetBearing: number, camAzimuth: number) => {
    let diff = ((targetBearing - camAzimuth + 540) % 360) - 180;
    if (diff < -180) diff += 360;
    return diff;
  };

  // Drag handlers on AR camera horizon
  const onArPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest('button')) return;
    dragStartRef.current = { x: e.clientX, startAzimuth: azimuth };
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const onArPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragStartRef.current) return;
    const dx = e.clientX - dragStartRef.current.x;
    const nextAz = (Math.round(dragStartRef.current.startAzimuth - dx * 0.35) % 360 + 360) % 360;
    setAzimuth(nextAz);
  };

  const onArPointerUp = () => {
    dragStartRef.current = null;
  };

  const inFovItems = visibleItems
    .map((item) => ({
      item,
      rel: relativeAngle(item.bearingDeg, azimuth),
    }))
    .filter(({ rel }) => Math.abs(rel) <= FOV_HALF)
    .sort((a, b) => a.rel - b.rel);

  return (
    <div className={styles.demoRoot}>
      {/* Live Feedback Status Strip */}
      <div className={styles.liveStrip} role="status" aria-live="polite">
        <span className={styles.livePill}>
          <span
            className={`${styles.liveDot} ${running ? styles.liveDotPulse : ''}`}
            aria-hidden="true"
          />
          {running ? `LIVE 1 Hz · TICK #${elapsedSec}` : 'PAUSED'}
        </span>
        <span className={styles.feedbackText}>{statusFeedback}</span>
      </div>

      {/* Top Instrument Control Console */}
      <div className={`instrument-frame ${styles.controlsPanel}`}>
        <div className={styles.controlGroup}>
          <label htmlFor="demo-station-select" className={`mono ${styles.ctrlLabel}`}>
            1. OBSERVER LOCATION ($GPRMC)
          </label>
          <select
            id="demo-station-select"
            value={stationId}
            onChange={(e) => handleStationChange(e.target.value)}
            className={styles.selectInput}
          >
            {OBSERVER_STATIONS.map((s) => (
              <option key={s.id} value={s.id}>
                {s.label} · {s.lat.toFixed(2)}°N
              </option>
            ))}
          </select>
          <span className={styles.stationNote}>{station.locationNote}</span>
        </div>

        <div className={styles.controlGroup}>
          <label htmlFor="demo-azimuth-slider" className={`mono ${styles.ctrlLabel}`}>
            2. PAN PHONE CAMERA AZIMUTH: {azimuth}°
          </label>
          <input
            id="demo-azimuth-slider"
            type="range"
            min={0}
            max={359}
            value={azimuth}
            onChange={(e) => setAzimuth(Number(e.target.value))}
            className={styles.azimuthSlider}
          />
          <div className={styles.quickBearings}>
            {[
              { lbl: 'N 0°', deg: 0 },
              { lbl: 'E 90°', deg: 90 },
              { lbl: 'SSE 155°', deg: 155 },
              { lbl: 'SW 225°', deg: 225 },
            ].map((b) => (
              <button
                key={b.lbl}
                type="button"
                id={`demo-bearing-btn-${b.deg}`}
                className={`mono ${styles.miniBtn} ${
                  Math.abs(azimuth - b.deg) <= 5 ? styles.miniBtnActive : ''
                }`}
                onClick={() => {
                  setAzimuth(b.deg);
                  setStatusFeedback(`Camera locked to bearing ${b.lbl}`);
                }}
              >
                {b.lbl}
              </button>
            ))}
          </div>
        </div>

        <div className={styles.controlGroup}>
          <span className={`mono ${styles.ctrlLabel}`}>3. PROJECTION ENGINE &amp; ACTIONS</span>
          <div className="segmented-control" role="group" aria-label="Projection math version">
            <button
              type="button"
              id="demo-mode-legacy"
              className="segmented-btn"
              aria-pressed={engineMode === 'legacy-2018'}
              onClick={() => handleEngineMode('legacy-2018')}
            >
              2018 lib.js
            </button>
            <button
              type="button"
              id="demo-mode-modern"
              className="segmented-btn"
              aria-pressed={engineMode === 'modern-enu'}
              onClick={() => handleEngineMode('modern-enu')}
            >
              Modern ENU
            </button>
          </div>

          <div className={styles.actionRow}>
            <button
              type="button"
              id="demo-inject-vessel"
              className={`mono ${styles.injectBtn}`}
              onClick={injectSyntheticVessel}
            >
              + Spawn Vessel Ahead
            </button>
            <button
              type="button"
              id="demo-toggle-cull"
              className={`mono ${styles.miniBtn} ${enforceThreeMileCull ? styles.miniBtnActive : ''}`}
              aria-pressed={enforceThreeMileCull}
              onClick={handleToggleCull}
            >
              3-Mi Filter: {enforceThreeMileCull ? 'ON' : 'OFF'}
            </button>
            <button
              type="button"
              id="demo-toggle-clock"
              className={`mono ${styles.miniBtn}`}
              onClick={handleToggleClock}
            >
              {running ? 'Pause' : 'Resume'}
            </button>
          </div>
        </div>
      </div>

      {/* Synchronized Dual Viewports: Mobile AR Camera Horizon + Top-Down Mercator Radar */}
      <div className={styles.dualViewports}>
        {/* Left: ViroReact Mobile AR Horizon View (Interactive Drag-to-Pan) */}
        <div className={`instrument-frame ${styles.arViewport}`}>
          <div className={styles.paneHeader}>
            <span className="mono">
              IPHONE AR CAMERA VIEW · DRAG TO PAN · FOV {((azimuth - FOV_HALF + 360) % 360).toFixed(0)}°–
              {((azimuth + FOV_HALF) % 360).toFixed(0)}°
            </span>
            <span className="mono" style={{ color: 'var(--signal-daisy)' }}>
              {inFovItems.length} IN VIEW · {visibleItems.length}/{projectedItems.length} ACTIVE
            </span>
          </div>

          <div
            className={styles.arStage}
            onPointerDown={onArPointerDown}
            onPointerMove={onArPointerMove}
            onPointerUp={onArPointerUp}
            onPointerCancel={onArPointerUp}
            title="Drag left or right to pan the AR camera"
          >
            <div className={styles.compassTape}>
              <span>{((azimuth - 35 + 360) % 360).toFixed(0)}°</span>
              <span style={{ color: 'var(--signal-vermilion)', fontWeight: 700 }}>
                ▼ {azimuth}° HEADING
              </span>
              <span>{((azimuth + 35) % 360).toFixed(0)}°</span>
            </div>

            {/* Subtle sea horizon & vessel silhouettes along horizon line */}
            <div className={styles.horizonLine} />

            {inFovItems.map(({ item, rel }, laneIdx) => {
              const lanes = [23, 39, 55, 73];
              const leftPct = Math.max(16, Math.min(84, 50 + (rel / FOV_HALF) * 38));
              const topPct = lanes[laneIdx % lanes.length];
              const color = TIER_COLORS[item.hudObj.distance] ?? '#4B9CD3';
              const isSelected = item.pkt.mmsi === activeItem.pkt.mmsi;

              return (
                <button
                  key={item.pkt.mmsi}
                  type="button"
                  id={`demo-ar-marker-${item.pkt.mmsi}`}
                  className={`${styles.arMarker} ${isSelected ? styles.arMarkerSelected : ''}`}
                  style={{
                    left: `${leftPct.toFixed(2)}%`,
                    top: `${topPct}%`,
                    borderColor: color,
                  }}
                  onClick={() => {
                    setSelectedMmsi(item.pkt.mmsi);
                    setStatusFeedback(
                      `Locked onto ${item.hudObj.name} (${item.hudObj.distanceInMiles} mi · AR x=${item.hudObj.x}m, z=${item.hudObj.z}m)`
                    );
                  }}
                >
                  <span className={styles.arTitle}>
                    {isSelected ? '◉ ' : ''}
                    {item.hudObj.name}
                  </span>
                  <span className="mono" style={{ color }}>
                    {item.hudObj.distanceInMiles} mi · scl:{item.hudObj.scl}
                  </span>
                  <span className={`mono ${styles.arMeta}`}>
                    HDG {item.hudObj.hdg}{' '}
                    {item.hudObj.speed !== undefined ? `· ${item.hudObj.speed} kt` : ''}
                  </span>
                </button>
              );
            })}

            {inFovItems.length === 0 && (
              <div className={styles.emptyFovHint}>
                No ships in this {azimuth}° sector. Drag horizontally, press{' '}
                <strong>SSE 155°</strong>, or click <strong>+ Spawn Vessel Ahead</strong>.
              </div>
            )}
          </div>
        </div>

        {/* Right: Top-Down Mercator / ENU (x, z) Spatial Plot */}
        <div className={`instrument-frame ${styles.radarViewport}`}>
          <div className={styles.paneHeader}>
            <span className="mono">
              TOP-DOWN METER SPACE (X EAST, -Z NORTH) ·{' '}
              {engineMode === 'legacy-2018' ? '2018 MERCATOR' : 'MODERN ENU'}
            </span>
            <span className="mono">RINGS: 1 / 2 / 3 MI</span>
          </div>

          <svg
            viewBox="-260 -260 520 520"
            className={styles.radarSvg}
            role="img"
            aria-label="Top-down local meter space radar plot"
          >
            <rect x="-260" y="-260" width="520" height="520" fill="#060d15" />

            {/* Camera FOV Wedge */}
            {(() => {
              const r = 245;
              const a1 = ((azimuth - FOV_HALF - 90) * Math.PI) / 180;
              const a2 = ((azimuth + FOV_HALF - 90) * Math.PI) / 180;
              const x1 = (Math.cos(a1) * r).toFixed(2);
              const y1 = (Math.sin(a1) * r).toFixed(2);
              const x2 = (Math.cos(a2) * r).toFixed(2);
              const y2 = (Math.sin(a2) * r).toFixed(2);
              return (
                <path
                  d={`M 0 0 L ${x1} ${y1} A ${r} ${r} 0 0 1 ${x2} ${y2} Z`}
                  fill="rgba(224, 90, 58, 0.11)"
                  stroke="rgba(224, 90, 58, 0.38)"
                  strokeWidth="1.2"
                />
              );
            })()}

            {/* Axes */}
            <line x1="-250" y1="0" x2="250" y2="0" stroke="rgba(237,234,226,0.12)" />
            <line x1="0" y1="-250" x2="0" y2="250" stroke="rgba(237,234,226,0.12)" />

            {/* 1 mi, 2 mi, 3 mi cutoff */}
            <circle cx="0" cy="0" r="62" fill="none" stroke="#E05A3A" strokeOpacity="0.38" strokeDasharray="3 3" />
            <circle cx="0" cy="0" r="124" fill="none" stroke="#C99A49" strokeOpacity="0.38" strokeDasharray="3 3" />
            <circle cx="0" cy="0" r="186" fill="none" stroke="#4B9CD3" strokeOpacity="0.55" />
            <text x="6" y="-191" fill="#4B9CD3" fontSize="10" fontFamily="monospace">
              3.0 mi showDontShow() boundary
            </text>

            {/* Observer Origin */}
            <circle cx="0" cy="0" r="5" fill="#2EC47A" />

            {/* Projected Contacts */}
            {projectedItems.map((item, idx) => {
              const scale = 0.0385;
              const pxNum = Math.max(-232, Math.min(232, item.hudObj.x * scale));
              const pyNum = Math.max(-232, Math.min(232, item.hudObj.z * scale));
              const px = Number(pxNum.toFixed(2));
              const py = Number(pyNum.toFixed(2));
              const culled = enforceThreeMileCull && !item.hudObj.show;
              const color = TIER_COLORS[item.hudObj.distance] ?? '#4B9CD3';
              const selected = item.pkt.mmsi === activeItem.pkt.mmsi;
              const placeLeft = idx % 2 === 1;
              const dy = idx % 3 === 0 ? -8 : idx % 3 === 1 ? 13 : 3;

              return (
                <g
                  key={item.pkt.mmsi}
                  style={{ cursor: 'pointer', opacity: culled ? 0.28 : 1 }}
                  onClick={() => {
                    setSelectedMmsi(item.pkt.mmsi);
                    setStatusFeedback(
                      `Selected ${item.hudObj.name} on radar · Bearing ${item.bearingDeg.toFixed(0)}°`
                    );
                  }}
                >
                  {selected && (
                    <>
                      <line
                        x1="0"
                        y1="0"
                        x2={px}
                        y2={py}
                        stroke={color}
                        strokeWidth="1"
                        strokeDasharray="3 3"
                        strokeOpacity="0.65"
                      />
                      <circle cx={px} cy={py} r="12" fill="none" stroke="#EDEAE2" strokeWidth="1.5" />
                    </>
                  )}
                  <circle cx={px} cy={py} r="5.5" fill={color} />
                  <text
                    x={placeLeft ? px - 9 : px + 9}
                    y={py + dy}
                    textAnchor={placeLeft ? 'end' : 'start'}
                    fill="#EDEAE2"
                    fontSize="9.5"
                    fontFamily="monospace"
                  >
                    {item.hudObj.name}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>
      </div>

      {/* Bottom Inspector: Raw Synthetic NMEA Stream + Exact makeAisObj() JSON Output */}
      <div className={styles.inspectorGrid}>
        <div className={`instrument-frame ${styles.streamCard}`}>
          <div className={styles.paneHeader}>
            <span className="mono">SYNTHETIC VHF RADIO STREAM (!AIVDM + $GPRMC)</span>
            <span className="mono">CLICK ROW TO INSPECT</span>
          </div>
          <div className={styles.nmeaList}>
            <div className={`mono ${styles.gprmcRow}`}>{station.gprmcSample}</div>
            {projectedItems.map((item) => {
              const selected = item.pkt.mmsi === activeItem.pkt.mmsi;
              return (
                <button
                  key={item.pkt.mmsi}
                  type="button"
                  id={`demo-nmea-row-${item.pkt.mmsi}`}
                  className={`mono ${styles.nmeaRow} ${selected ? styles.nmeaRowActive : ''}`}
                  onClick={() => {
                    setSelectedMmsi(item.pkt.mmsi);
                    setStatusFeedback(`Inspecting raw !AIVDM frame for ${item.hudObj.name}`);
                  }}
                >
                  <span>{item.pkt.rawNmea}</span>
                  <span className={styles.nmeaTag}>
                    {item.hudObj.show ? `${item.hudObj.distanceInMiles} mi` : 'CULLED >3mi'}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <div className={`instrument-frame ${styles.jsonCard}`}>
          <div className={styles.paneHeader}>
            <span className="mono">
              makeAisObj() OUTPUT · {activeItem.shardInfo.shardKey}
            </span>
            <span className="mono" style={{ color: 'var(--signal-brass)' }}>
              -{activeItem.shardInfo.comparisonsSavedPct}% DB scans
            </span>
          </div>
          <pre className={`code-block ${styles.jsonPre}`}>
            <code>{JSON.stringify(activeItem.hudObj, null, 2)}</code>
          </pre>
          {engineMode === 'legacy-2018' && activeItem.pkt.hdg !== undefined && (
            <div className={styles.legacyQuirkNote}>
              <strong>Real 2018 quirk preserved:</strong> Because{' '}
              <code className="mono">elem.hdg</code> ({activeItem.pkt.hdg}°) is present, my original{' '}
              <code className="mono">lib.js:289-299</code> entered{' '}
              <code className="mono">if (hdg)</code> and skipped{' '}
              <code className="mono">else if (sog)</code>—omitting{' '}
              <code className="mono">speed</code>. Toggle <strong>Modern ENU</strong> above to see
              the fix live.
            </div>
          )}
        </div>
      </div>

      {/* Compact Provenance Note */}
      <p className={styles.footnote}>
        <strong>Synthetic browser simulation:</strong> My original 2018 server ran against a
        physical USB <code className="mono">dAISy</code> VHF receiver on an offline Raspberry Pi.
        This live browser simulator runs a faithful TypeScript port of my original{' '}
        <code className="mono">lib.js</code> coordinate, Haversine, and MMSI-sharding functions over
        real-time synthetic ITU-R M.1371 <code className="mono">!AIVDM</code> packets.
      </p>
    </div>
  );
}
