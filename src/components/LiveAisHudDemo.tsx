'use client';

import React, { useEffect, useMemo, useState } from 'react';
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

export function LiveAisHudDemo() {
  const [stationId, setStationId] = useState<string>(OBSERVER_STATIONS[0].id);
  const station: ObserverStation =
    OBSERVER_STATIONS.find((s) => s.id === stationId) ?? OBSERVER_STATIONS[0];

  const [azimuth, setAzimuth] = useState<number>(OBSERVER_STATIONS[0].defaultAzimuth);
  const [engineMode, setEngineMode] = useState<'legacy-2018' | 'modern-enu'>('legacy-2018');
  const [enforceThreeMileCull, setEnforceThreeMileCull] = useState<boolean>(true);
  const [running, setRunning] = useState<boolean>(true);
  const [elapsedSec, setElapsedSec] = useState<number>(0);
  const [customPackets, setCustomPackets] = useState<DecodedAisPacket[]>([]);
  const [selectedMmsi, setSelectedMmsi] = useState<string>('367400210');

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
    }
  };

  const injectSyntheticVessel = () => {
    const angleRad = (azimuth * Math.PI) / 180;
    const distDeg = 0.0085 + (customPackets.length % 3) * 0.0055;
    const lat = Number((station.lat + Math.cos(angleRad) * distDeg).toFixed(6));
    const lon = Number((station.lon + Math.sin(angleRad) * distDeg).toFixed(6));
    const mmsi = `366990${100 + customPackets.length + 1}`;
    const nmea = encodeSyntheticType1Aivdm({
      mmsi,
      lat,
      lon,
      sog: 12.4,
      cog: (azimuth + 90) % 360,
      hdg: Math.round((azimuth + 90) % 360),
      navStatusCode: 0,
      channel: customPackets.length % 2 === 0 ? 'A' : 'B',
    });
    const decoded = decodeAivdmSentence(nmea);
    if (decoded.packet) {
      setCustomPackets((prev) => [decoded.packet!, ...prev.slice(0, 3)]);
      setSelectedMmsi(mmsi);
    }
  };

  const fleet = useMemo(() => {
    const base = buildSyntheticFleet(station, elapsedSec);
    return [...customPackets, ...base];
  }, [station, elapsedSec, customPackets]);

  const projectedItems = useMemo(() => {
    return fleet.map((pkt, idx) => {
      const hudObj: LegacyAisHudObject = makeAisObj(
        { lat: station.lat, lon: station.lon },
        pkt,
        elapsedSec * fleet.length + idx,
        engineMode
      );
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

  return (
    <div className={styles.demoRoot}>
      {/* Honest Provenance Banner */}
      <div className={styles.provenanceBanner}>
        <span className={styles.bannerBadge}>SIMULATION DISCLOSURE</span>
        <p>
          The original 2018 <code className="mono">ba5eem/logreader</code> server required physical
          USB serial hardware (<code className="mono">dAISy</code> VHF receiver) and an offline local
          network. This browser laboratory executes a <strong>faithful TypeScript port</strong> of
          the original <code className="mono">lib.js</code> spatial projection, Haversine tiering,
          and ITU country-shard algorithms against <strong>100% synthetic</strong> ITU-R M.1371{' '}
          <code className="mono">!AIVDM</code> packets.
        </p>
      </div>

      {/* Top Instrument Control Console */}
      <div className={`instrument-frame ${styles.controlsPanel}`}>
        <div className={styles.controlGroup}>
          <label htmlFor="demo-station-select" className={`mono ${styles.ctrlLabel}`}>
            OBSERVER FIELD STATION ($GPRMC)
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
            PELORUS CAMERA AZIMUTH: {azimuth}°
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
                className={`mono ${styles.miniBtn}`}
                onClick={() => setAzimuth(b.deg)}
              >
                {b.lbl}
              </button>
            ))}
          </div>
        </div>

        <div className={styles.controlGroup}>
          <span className={`mono ${styles.ctrlLabel}`}>ENGINE &amp; CULLING CONTROLS</span>
          <div className="segmented-control" role="group" aria-label="Projection math version">
            <button
              type="button"
              id="demo-mode-legacy"
              className="segmented-btn"
              aria-pressed={engineMode === 'legacy-2018'}
              onClick={() => setEngineMode('legacy-2018')}
            >
              2018 lib.js
            </button>
            <button
              type="button"
              id="demo-mode-modern"
              className="segmented-btn"
              aria-pressed={engineMode === 'modern-enu'}
              onClick={() => setEngineMode('modern-enu')}
            >
              Modern ENU
            </button>
          </div>

          <div className={styles.actionRow}>
            <button
              type="button"
              id="demo-toggle-clock"
              className={`mono ${styles.miniBtn}`}
              onClick={() => setRunning((r) => !r)}
            >
              {running ? 'Pause 1Hz Poll' : 'Resume 1Hz Poll'}
            </button>
            <button
              type="button"
              id="demo-toggle-cull"
              className={`mono ${styles.miniBtn}`}
              aria-pressed={enforceThreeMileCull}
              onClick={() => setEnforceThreeMileCull((c) => !c)}
            >
              showDontShow(&lt;3mi): {enforceThreeMileCull ? 'ON' : 'OFF'}
            </button>
            <button
              type="button"
              id="demo-inject-vessel"
              className={`mono ${styles.injectBtn}`}
              onClick={injectSyntheticVessel}
            >
              + Inject !AIVDM Contact
            </button>
          </div>
        </div>
      </div>

      {/* Synchronized Dual Viewports: Bridge-Wing AR Camera + Top-Down Mercator Plot */}
      <div className={styles.dualViewports}>
        {/* Left: ViroReact Mobile AR Horizon View */}
        <div className={`instrument-frame ${styles.arViewport}`}>
          <div className={styles.paneHeader}>
            <span className="mono">
              VIROREACT AR CAMERA HORIZON · FOV {((azimuth - FOV_HALF + 360) % 360).toFixed(0)}°–
              {((azimuth + FOV_HALF) % 360).toFixed(0)}°
            </span>
            <span className="mono" style={{ color: 'var(--signal-daisy)' }}>
              {visibleItems.length}/{projectedItems.length} RENDERED
            </span>
          </div>

          <div className={styles.arStage}>
            <div className={styles.compassTape}>
              <span>{((azimuth - 35 + 360) % 360).toFixed(0)}°</span>
              <span style={{ color: 'var(--signal-vermilion)', fontWeight: 700 }}>
                ▼ {azimuth}° LUBBER
              </span>
              <span>{((azimuth + 35) % 360).toFixed(0)}°</span>
            </div>

            <div className={styles.horizonLine} />

            {(() => {
              const inFovItems = visibleItems
                .map((item) => ({
                  item,
                  rel: relativeAngle(item.bearingDeg, azimuth),
                }))
                .filter(({ rel }) => Math.abs(rel) <= FOV_HALF)
                .sort((a, b) => a.rel - b.rel);

              const lanes = [24, 40, 56, 74];
              return inFovItems.map(({ item, rel }, laneIdx) => {
                const leftPct = Math.max(18, Math.min(82, 50 + (rel / FOV_HALF) * 38));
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
                    onClick={() => setSelectedMmsi(item.pkt.mmsi)}
                  >
                    <span className={styles.arTitle}>{item.hudObj.name}</span>
                    <span className="mono" style={{ color }}>
                      {item.hudObj.distanceInMiles} mi · scl:{item.hudObj.scl}
                    </span>
                    <span className={`mono ${styles.arMeta}`}>
                      HDG {item.hudObj.hdg}{' '}
                      {item.hudObj.speed !== undefined ? `· ${item.hudObj.speed} kt` : ''}
                    </span>
                  </button>
                );
              });
            })()}

            {visibleItems.filter((i) => Math.abs(relativeAngle(i.bearingDeg, azimuth)) <= FOV_HALF)
              .length === 0 && (
              <div className={styles.emptyFovHint}>
                No contacts inside current {azimuth}° camera sector — drag the Pelorus Azimuth
                slider or click <strong>+ Inject !AIVDM Contact</strong>.
              </div>
            )}
          </div>
        </div>

        {/* Right: Top-Down Mercator / ENU (x, z) Spatial Plot */}
        <div className={`instrument-frame ${styles.radarViewport}`}>
          <div className={styles.paneHeader}>
            <span className="mono">
              LOCAL METER SPACE (X EAST, -Z NORTH) ·{' '}
              {engineMode === 'legacy-2018' ? 'SPHERICAL MERCATOR' : 'ENU TANGENT'}
            </span>
            <span className="mono">RINGS: 1 / 2 / 3 MI</span>
          </div>

          <svg viewBox="-260 -260 520 520" className={styles.radarSvg} role="img" aria-label="Top-down local meter space radar plot">
            <rect x="-260" y="-260" width="520" height="520" fill="#060d15" />

            {/* Camera FOV Wedge (rounded for exact SSR/CSR hydration parity) */}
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
                  fill="rgba(224, 90, 58, 0.09)"
                  stroke="rgba(224, 90, 58, 0.32)"
                  strokeWidth="1"
                />
              );
            })()}

            {/* Axes */}
            <line x1="-250" y1="0" x2="250" y2="0" stroke="rgba(237,234,226,0.12)" />
            <line x1="0" y1="-250" x2="0" y2="250" stroke="rgba(237,234,226,0.12)" />

            {/* 1 mi (~1609m -> 62px), 2 mi (124px), 3 mi showDontShow cutoff (186px) */}
            <circle cx="0" cy="0" r="62" fill="none" stroke="#E05A3A" strokeOpacity="0.35" strokeDasharray="3 3" />
            <circle cx="0" cy="0" r="124" fill="none" stroke="#C99A49" strokeOpacity="0.35" strokeDasharray="3 3" />
            <circle cx="0" cy="0" r="186" fill="none" stroke="#4B9CD3" strokeOpacity="0.5" />
            <text x="6" y="-191" fill="#4B9CD3" fontSize="10" fontFamily="monospace">
              3.0 mi showDontShow() boundary
            </text>

            {/* Observer Origin */}
            <circle cx="0" cy="0" r="5" fill="#2EC47A" />

            {/* Projected Contacts with staggered label anchors to avoid origin collisions */}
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
                  style={{ cursor: 'pointer', opacity: culled ? 0.3 : 1 }}
                  onClick={() => setSelectedMmsi(item.pkt.mmsi)}
                >
                  {selected && (
                    <circle cx={px} cy={py} r="12" fill="none" stroke="#EDEAE2" strokeWidth="1.4" />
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
            <span className="mono">SYNTHETIC SERIAL BUFFER (dAISy + $GPRMC)</span>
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
                  onClick={() => setSelectedMmsi(item.pkt.mmsi)}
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
              makeAisObj(device, elem) OUTPUT · {activeItem.shardInfo.shardKey}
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
              <strong>Authentic 2018 quirk visible above:</strong> Because{' '}
              <code className="mono">elem.hdg</code> ({activeItem.pkt.hdg}°) is present,{' '}
              <code className="mono">lib.js:289-299</code> entered{' '}
              <code className="mono">if (hdg)</code> and skipped{' '}
              <code className="mono">else if (sog)</code>—omitting{' '}
              <code className="mono">speed</code>! Switch to <strong>Modern ENU</strong> above to
              compare.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
