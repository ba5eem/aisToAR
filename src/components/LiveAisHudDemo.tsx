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

interface CustomSpawn {
  mmsi: string;
  customName: string;
  baseLat: number;
  baseLon: number;
  sog: number;
  cog: number;
  channel: 'A' | 'B';
  spawnSimSec: number;
}

export function LiveAisHudDemo() {
  const [stationId, setStationId] = useState<string>(OBSERVER_STATIONS[0].id);
  const station: ObserverStation =
    OBSERVER_STATIONS.find((s) => s.id === stationId) ?? OBSERVER_STATIONS[0];

  const [azimuth, setAzimuth] = useState<number>(OBSERVER_STATIONS[0].defaultAzimuth);
  const [autoPan, setAutoPan] = useState<boolean>(false);
  const [engineMode, setEngineMode] = useState<'legacy-2018' | 'modern-enu'>('legacy-2018');
  const [enforceThreeMileCull, setEnforceThreeMileCull] = useState<boolean>(true);
  const [fastTimeLapse, setFastTimeLapse] = useState<boolean>(true);
  const [running, setRunning] = useState<boolean>(true);
  const [simSec, setSimSec] = useState<number>(0);
  const [sweepDeg, setSweepDeg] = useState<number>(0);
  const [customSpawns, setCustomSpawns] = useState<CustomSpawn[]>([]);
  const [selectedMmsi, setSelectedMmsi] = useState<string>('367400210');
  const [statusFeedback, setStatusFeedback] = useState<string>(
    'Live VHF AIS stream active — drag the AR horizon, pan Azimuth, or click any ship to inspect its !AIVDM decode'
  );

  const dragStartRef = useRef<{ x: number; startAzimuth: number } | null>(null);

  // Continuous 12.5 Hz simulation & radar sweep loop so motion is immediately visible in <1s
  useEffect(() => {
    if (!running) return;
    const dtReal = 0.08; // 80ms frame step
    const timer = window.setInterval(() => {
      const timeScale = fastTimeLapse ? 12 : 1;
      setSimSec((prev) => prev + dtReal * timeScale);
      setSweepDeg((prev) => (prev + 6.4) % 360);
      if (autoPan && !dragStartRef.current) {
        setAzimuth((prev) => Number(((prev + 0.8) % 360).toFixed(0)));
      }
    }, 80);
    return () => window.clearInterval(timer);
  }, [running, fastTimeLapse, autoPan]);

  const handleStationChange = (nextId: string) => {
    setStationId(nextId);
    const st = OBSERVER_STATIONS.find((s) => s.id === nextId);
    if (st) {
      setAzimuth(st.defaultAzimuth);
      setCustomSpawns([]);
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
          : 'showDontShow(<3 mi) OFF — all received vessels including TRADEWIND CORAL (>3 mi) are shown'
      );
      return next;
    });
  };

  const handleToggleSpeed = () => {
    setFastTimeLapse((prev) => {
      const next = !prev;
      setStatusFeedback(
        next
          ? 'Harbor time-lapse set to 12× so vessel transit across bearings is clearly visible'
          : 'Simulation set to 1× real-time harbor speed'
      );
      return next;
    });
  };

  const handleToggleClock = () => {
    setRunning((prev) => {
      const next = !prev;
      setStatusFeedback(
        next ? 'Live VHF AIS broadcast stream resumed' : 'Simulation paused — inspect static frame values'
      );
      return next;
    });
  };

  const injectSyntheticVessel = () => {
    const preset = SPAWN_PRESET_NAMES[customSpawns.length % SPAWN_PRESET_NAMES.length];
    const spreadDeg = ((customSpawns.length % 3) - 1) * 14;
    const targetBearing = (azimuth + spreadDeg + 360) % 360;
    const angleRad = (targetBearing * Math.PI) / 180;
    const distDeg = 0.008 + (customSpawns.length % 3) * 0.0045;
    const baseLat = Number((station.lat + Math.cos(angleRad) * distDeg).toFixed(6));
    const baseLon = Number((station.lon + Math.sin(angleRad) * distDeg).toFixed(6));
    const mmsi = `${preset.mmsi.slice(0, 7)}${String(10 + customSpawns.length).slice(-2)}`;
    const cog = Math.round((targetBearing + 92) % 360);

    const nextSpawn: CustomSpawn = {
      mmsi,
      customName: preset.label,
      baseLat,
      baseLon,
      sog: preset.sog,
      cog,
      channel: customSpawns.length % 2 === 0 ? 'A' : 'B',
      spawnSimSec: simSec,
    };

    setCustomSpawns((prev) => [nextSpawn, ...prev.slice(0, 3)]);
    setSelectedMmsi(mmsi);
    setStatusFeedback(
      `Injected live !AIVDM contact ${preset.label} (MMSI ${mmsi}) directly ahead at ${targetBearing}°`
    );
  };

  const fleet = useMemo(() => {
    const customDecoded = customSpawns
      .map((sp) => {
        const dt = simSec - sp.spawnSimSec;
        const phase = Math.sin((dt / 45) * Math.PI * 2) * 42;
        const meters = sp.sog * 0.514444 * phase;
        const rad = (sp.cog * Math.PI) / 180;
        const dLat = ((meters * Math.cos(rad)) / 6378137) * (180 / Math.PI);
        const dLon =
          ((meters * Math.sin(rad)) / (6378137 * Math.cos((station.lat * Math.PI) / 180))) *
          (180 / Math.PI);
        const lat = Number((sp.baseLat + dLat).toFixed(6));
        const lon = Number((sp.baseLon + dLon).toFixed(6));
        const nmea = encodeSyntheticType1Aivdm({
          mmsi: sp.mmsi,
          lat,
          lon,
          sog: sp.sog,
          cog: sp.cog,
          hdg: sp.cog,
          navStatusCode: 0,
          channel: sp.channel,
        });
        const res = decodeAivdmSentence(nmea, Math.round(1542758400000 + simSec * 1000));
        if (!res.packet) return null;
        return { pkt: res.packet, customName: sp.customName as string | undefined };
      })
      .filter((x): x is { pkt: DecodedAisPacket; customName: string | undefined } => x !== null);

    const base = buildSyntheticFleet(station, simSec).map((pkt) => ({
      pkt,
      customName: undefined as string | undefined,
    }));
    return [...customDecoded, ...base];
  }, [station, simSec, customSpawns]);

  const packetCount = Math.floor(simSec * 2.5) + fleet.length;

  const projectedItems = useMemo(() => {
    return fleet.map(({ pkt, customName }, idx) => {
      const hudObj: LegacyAisHudObject = makeAisObj(
        { lat: station.lat, lon: station.lon },
        pkt,
        Math.floor(simSec) * fleet.length + idx,
        engineMode
      );
      if (customName) {
        hudObj.name = customName;
      }
      const bearingDeg = geo.bearing(station.lat, station.lon, pkt.lat, pkt.lon);
      const shardInfo = resolveMmsiShard(pkt.mmsi);
      return { pkt, hudObj, bearingDeg, shardInfo };
    });
  }, [fleet, station, simSec, engineMode]);

  const visibleItems = enforceThreeMileCull
    ? projectedItems.filter((item) => item.hudObj.show)
    : projectedItems;

  const activeItem =
    projectedItems.find((i) => i.pkt.mmsi === selectedMmsi) ?? projectedItems[0];

  const FOV_HALF = 48;
  const relativeAngle = (targetBearing: number, camAzimuth: number) => {
    let diff = ((targetBearing - camAzimuth + 540) % 360) - 180;
    if (diff < -180) diff += 360;
    return diff;
  };

  const onArPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest('button')) return;
    setAutoPan(false);
    dragStartRef.current = { x: e.clientX, startAzimuth: azimuth };
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // Ignore synthetic pointer events in automated tests
    }
  };

  const onArPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragStartRef.current) return;
    const dx = e.clientX - dragStartRef.current.x;
    const nextAz = ((Math.round(dragStartRef.current.startAzimuth - dx * 0.35) % 360) + 360) % 360;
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
          {running
            ? `LIVE 162 MHz STREAM · ${fastTimeLapse ? '12×' : '1×'} · PKT #${packetCount}`
            : 'PAUSED'}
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
            onInput={(e) => {
              setAutoPan(false);
              setAzimuth(Number((e.target as HTMLInputElement).value));
            }}
            onChange={(e) => {
              setAutoPan(false);
              setAzimuth(Number(e.target.value));
            }}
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
                  !autoPan && Math.abs(azimuth - b.deg) <= 5 ? styles.miniBtnActive : ''
                }`}
                onClick={() => {
                  setAutoPan(false);
                  setAzimuth(b.deg);
                  setStatusFeedback(`Camera locked to bearing ${b.lbl}`);
                }}
              >
                {b.lbl}
              </button>
            ))}
            <button
              type="button"
              id="demo-autopan-btn"
              className={`mono ${styles.miniBtn} ${autoPan ? styles.miniBtnActive : ''}`}
              aria-pressed={autoPan}
              onClick={() => {
                setAutoPan((prev) => {
                  const next = !prev;
                  setStatusFeedback(
                    next
                      ? 'Auto-Pan 360° horizon sweep enabled'
                      : 'Auto-Pan stopped — manual camera bearing control'
                  );
                  return next;
                });
              }}
            >
              {autoPan ? 'Auto-Pan: ON' : 'Auto-Pan'}
            </button>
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
              id="demo-toggle-speed"
              className={`mono ${styles.miniBtn} ${fastTimeLapse ? styles.miniBtnActive : ''}`}
              aria-pressed={fastTimeLapse}
              onClick={handleToggleSpeed}
            >
              {fastTimeLapse ? '12× Speed' : '1× Real'}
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
            id="demo-ar-stage"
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

            <div className={styles.horizonLine} />
            <div className={styles.oceanWaves} />

            {inFovItems.map(({ item, rel }, laneIdx) => {
              const lanes = [20, 39, 57, 29];
              const leftPct = Math.max(14, Math.min(86, 50 + (rel / FOV_HALF) * 39));
              const topPct = lanes[laneIdx % lanes.length];
              const tetherHeightPct = Math.max(4, 68 - topPct);
              const color = TIER_COLORS[item.hudObj.distance] ?? '#4B9CD3';
              const isSelected = item.pkt.mmsi === activeItem.pkt.mmsi;
              const hullScale = item.hudObj.distanceInMiles < 0.8 ? 1.1 : item.hudObj.distanceInMiles < 1.8 ? 0.88 : 0.7;

              return (
                <React.Fragment key={item.pkt.mmsi}>
                  {/* Vertical AR stalk anchoring the floating HUD card down to the real hull on the water */}
                  <div
                    className={styles.arTether}
                    style={{
                      left: `${leftPct.toFixed(2)}%`,
                      top: `${topPct}%`,
                      height: `${tetherHeightPct}%`,
                      backgroundColor: color,
                    }}
                  />

                  {/* Moving ship silhouette on the water horizon */}
                  <div
                    className={styles.arShipHull}
                    style={{
                      left: `${leftPct.toFixed(2)}%`,
                      transform: `translate(-50%, -72%) scale(${hullScale})`,
                    }}
                    aria-hidden="true"
                  >
                    <svg width="48" height="20" viewBox="0 0 48 20" fill="none">
                      <path
                        d="M3 14L8 18H40L45 13H32V8H22V5H19V8H13V14H3Z"
                        fill={isSelected ? '#FFFFFF' : '#CBD5E1'}
                        fillOpacity={isSelected ? 0.96 : 0.78}
                      />
                      <circle cx="24" cy="13" r="3" fill={color} />
                    </svg>
                  </div>

                  <button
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
                      {item.hudObj.speed !== undefined
                        ? `· ${item.hudObj.speed} kt`
                        : item.pkt.sog !== undefined
                        ? `· (${item.pkt.sog} kt raw)`
                        : ''}
                    </span>
                  </button>
                </React.Fragment>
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
                  fill="rgba(224, 90, 58, 0.12)"
                  stroke="rgba(224, 90, 58, 0.42)"
                  strokeWidth="1.2"
                  pointerEvents="none"
                />
              );
            })()}

            {/* Live Rotating VHF Receiver Sweep Sector */}
            {running &&
              (() => {
                const r = 242;
                const lead = ((sweepDeg - 90) * Math.PI) / 180;
                const trail = ((sweepDeg - 28 - 90) * Math.PI) / 180;
                const lx = (Math.cos(lead) * r).toFixed(2);
                const ly = (Math.sin(lead) * r).toFixed(2);
                const tx = (Math.cos(trail) * r).toFixed(2);
                const ty = (Math.sin(trail) * r).toFixed(2);
                return (
                  <g pointerEvents="none">
                    <path
                      d={`M 0 0 L ${tx} ${ty} A ${r} ${r} 0 0 1 ${lx} ${ly} Z`}
                      fill="rgba(46, 196, 122, 0.08)"
                    />
                    <line
                      x1="0"
                      y1="0"
                      x2={lx}
                      y2={ly}
                      stroke="#2EC47A"
                      strokeOpacity="0.55"
                      strokeWidth="1.2"
                    />
                  </g>
                );
              })()}

            {/* Axes & Range Boundaries */}
            <g pointerEvents="none">
              <line x1="-250" y1="0" x2="250" y2="0" stroke="rgba(237,234,226,0.12)" />
              <line x1="0" y1="-250" x2="0" y2="250" stroke="rgba(237,234,226,0.12)" />
              <circle cx="0" cy="0" r="62" fill="none" stroke="#E05A3A" strokeOpacity="0.38" strokeDasharray="3 3" />
              <circle cx="0" cy="0" r="124" fill="none" stroke="#C99A49" strokeOpacity="0.38" strokeDasharray="3 3" />
              <circle cx="0" cy="0" r="186" fill="none" stroke="#4B9CD3" strokeOpacity="0.55" />
              <text x="6" y="-191" fill="#4B9CD3" fontSize="10" fontFamily="monospace">
                3.0 mi showDontShow() boundary
              </text>
              <circle cx="0" cy="0" r="5" fill="#2EC47A" />
            </g>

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

              const pulsePhase = ((simSec * 0.35 + idx * 0.22) % 1);
              const pulseR = 6 + pulsePhase * 15;
              const pulseOpacity = (1 - pulsePhase) * 0.55;

              const cogRad = (((item.pkt.cog ?? 0) - 90) * Math.PI) / 180;
              const vecLen = item.pkt.sog && item.pkt.sog > 0.5 ? Math.min(20, 7 + item.pkt.sog * 0.8) : 0;
              const vx = (px + Math.cos(cogRad) * vecLen).toFixed(2);
              const vy = (py + Math.sin(cogRad) * vecLen).toFixed(2);

              return (
                <g
                  key={item.pkt.mmsi}
                  id={`demo-radar-node-${item.pkt.mmsi}`}
                  pointerEvents="bounding-box"
                  style={{ cursor: 'pointer', opacity: culled ? 0.28 : 1 }}
                  onClick={() => {
                    setSelectedMmsi(item.pkt.mmsi);
                    setStatusFeedback(
                      `Selected ${item.hudObj.name} on radar · Bearing ${item.bearingDeg.toFixed(0)}°`
                    );
                  }}
                >
                  <circle cx={px} cy={py} r="14" fill="transparent" />
                  {running && !culled && (
                    <circle
                      cx={px}
                      cy={py}
                      r={pulseR.toFixed(1)}
                      fill="none"
                      stroke={color}
                      strokeOpacity={pulseOpacity.toFixed(2)}
                      strokeWidth="1"
                      pointerEvents="none"
                    />
                  )}
                  {vecLen > 0 && (
                    <line
                      x1={px}
                      y1={py}
                      x2={vx}
                      y2={vy}
                      stroke={color}
                      strokeWidth="1.4"
                      strokeOpacity="0.8"
                      pointerEvents="none"
                    />
                  )}
                  {selected && (
                    <g pointerEvents="none">
                      <line
                        x1="0"
                        y1="0"
                        x2={px}
                        y2={py}
                        stroke={color}
                        strokeWidth="1"
                        strokeDasharray="3 3"
                        strokeOpacity="0.7"
                      />
                      <circle cx={px} cy={py} r="12" fill="none" stroke="#EDEAE2" strokeWidth="1.5" />
                    </g>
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
