import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import styles from './HeroPelorusScene.module.css';

interface SimTarget {
  id: string;
  name: string;
  mmsi: string;
  x: number; // AR X (East)
  z: number; // AR Z (-North)
  distMi: number;
  hdg: string;
  tier: 'near' | 'mid' | 'far';
  colorHex: number;
  cssColor: string;
}

const TARGETS: SimTarget[] = [
  {
    id: 't1',
    name: 'TUG MALAMA',
    mmsi: '367400210',
    x: -2.1,
    z: -2.4,
    distMi: 0.48,
    hdg: 'WNW · 7.4 kt',
    tier: 'near',
    colorHex: 0xe05a3a,
    cssColor: '#E05A3A',
  },
  {
    id: 't2',
    name: 'MV KAIMANA',
    mmsi: '366900101',
    x: 2.6,
    z: -3.5,
    distMi: 1.32,
    hdg: 'ESE · 11.8 kt',
    tier: 'mid',
    colorHex: 0xc99a49,
    cssColor: '#C99A49',
  },
  {
    id: 't3',
    name: 'CATAMARAN HOKU',
    mmsi: '368120450',
    x: -4.2,
    z: -4.6,
    distMi: 1.85,
    hdg: 'ENE · 9.2 kt',
    tier: 'mid',
    colorHex: 0xc99a49,
    cssColor: '#C99A49',
  },
  {
    id: 't4',
    name: 'PACIFIC HORIZON',
    mmsi: '538009112',
    x: 5.7,
    z: -5.3,
    distMi: 2.55,
    hdg: 'WNW · 14.6 kt',
    tier: 'far',
    colorHex: 0x4b9cd3,
    cssColor: '#4B9CD3',
  },
  {
    id: 't5',
    name: 'HNL HARBOR BUOY',
    mmsi: '993692030',
    x: 0.15,
    z: -1.65,
    distMi: 0.26,
    hdg: 'MOORED · AID',
    tier: 'near',
    colorHex: 0x2ec47a,
    cssColor: '#2EC47A',
  },
];

export function HeroPelorusScene() {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [fusionStage, setFusionStage] = useState<number>(100);
  const [sweeping, setSweeping] = useState<boolean>(false);
  const [selectedId, setSelectedId] = useState<string>('t2');
  const [webglReady, setWebglReady] = useState<boolean>(true);
  const [projectedLabels, setProjectedLabels] = useState<
    Array<{ id: string; left: number; top: number; visible: boolean }>
  >([]);

  const fusionRef = useRef<number>(100);
  const selectedRef = useRef<string>('t2');

  useEffect(() => {
    fusionRef.current = fusionStage;
  }, [fusionStage]);

  useEffect(() => {
    selectedRef.current = selectedId;
  }, [selectedId]);

  useEffect(() => {
    if (!sweeping) return;
    const timer = window.setInterval(() => {
      setFusionStage((prev) => {
        if (prev >= 100) {
          setSweeping(false);
          return 100;
        }
        return Math.min(100, prev + 4);
      });
    }, 45);
    return () => window.clearInterval(timer);
  }, [sweeping]);

  const triggerFusionSweep = () => {
    setFusionStage(0);
    fusionRef.current = 0;
    setSweeping(true);
  };

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      queueMicrotask(() => setWebglReady(false));
      return;
    }

    const width = container.clientWidth || 800;
    const height = container.clientHeight || 460;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x081018, 0.052);

    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 100);
    camera.position.set(0, 3.6, 5.4);
    camera.lookAt(0, 0.2, -2.6);

    const grid = new THREE.GridHelper(22, 22, 0x244666, 0x132638);
    grid.position.y = -0.02;
    scene.add(grid);

    const ringConfigs = [
      { r: 2.6, color: 0xe05a3a, opacity: 0.45 },
      { r: 4.8, color: 0xc99a49, opacity: 0.36 },
      { r: 7.2, color: 0x4b9cd3, opacity: 0.3 },
    ];
    ringConfigs.forEach(({ r, color, opacity }) => {
      const ringGeo = new THREE.RingGeometry(r - 0.025, r + 0.025, 96);
      ringGeo.rotateX(-Math.PI / 2);
      const ringMat = new THREE.MeshBasicMaterial({
        color,
        transparent: true,
        opacity,
        side: THREE.DoubleSide,
      });
      scene.add(new THREE.Mesh(ringGeo, ringMat));
    });

    const originRingGeo = new THREE.RingGeometry(0.32, 0.38, 48);
    originRingGeo.rotateX(-Math.PI / 2);
    const originRing = new THREE.Mesh(
      originRingGeo,
      new THREE.MeshBasicMaterial({ color: 0x2ec47a, side: THREE.DoubleSide })
    );
    scene.add(originRing);

    // Rotating 3D Pelorus sweep ray around observer origin
    const sweepRayGeo = new THREE.BufferGeometry().setFromPoints([
      new THREE.Vector3(0, 0.03, 0),
      new THREE.Vector3(0, 0.03, -8.2),
    ]);
    const sweepRayMat = new THREE.LineBasicMaterial({
      color: 0x2ec47a,
      transparent: true,
      opacity: 0.55,
    });
    const sweepRay = new THREE.Line(sweepRayGeo, sweepRayMat);
    scene.add(sweepRay);

    const ticksGroup = new THREE.Group();
    for (let i = 0; i < 16; i++) {
      const angle = (i / 16) * Math.PI * 2;
      const inner = i % 4 === 0 ? 1.15 : 1.25;
      const outer = 1.38;
      const pts = [
        new THREE.Vector3(Math.sin(angle) * inner, 0.01, -Math.cos(angle) * inner),
        new THREE.Vector3(Math.sin(angle) * outer, 0.01, -Math.cos(angle) * outer),
      ];
      const lineGeo = new THREE.BufferGeometry().setFromPoints(pts);
      const lineMat = new THREE.LineBasicMaterial({
        color: i === 0 ? 0xe05a3a : 0x97a9ba,
        transparent: true,
        opacity: i % 4 === 0 ? 0.75 : 0.35,
      });
      ticksGroup.add(new THREE.Line(lineGeo, lineMat));
    }
    scene.add(ticksGroup);

    const targetNodes = TARGETS.map((t, idx) => {
      const group = new THREE.Group();
      group.position.set(t.x, 0, t.z);

      const hullGeo = new THREE.ConeGeometry(0.16, 0.52, 4);
      hullGeo.rotateX(Math.PI / 2);
      hullGeo.rotateY(idx * 0.7);
      const hullMat = new THREE.MeshBasicMaterial({ color: 0xaec2d6, wireframe: true });
      const hull = new THREE.Mesh(hullGeo, hullMat);
      hull.position.y = 0.08;
      group.add(hull);

      const waveGeo = new THREE.RingGeometry(0.24, 0.29, 36);
      waveGeo.rotateX(-Math.PI / 2);
      const waveMat = new THREE.MeshBasicMaterial({
        color: t.colorHex,
        transparent: true,
        opacity: 0.65,
        side: THREE.DoubleSide,
      });
      const wave = new THREE.Mesh(waveGeo, waveMat);
      wave.position.y = 0.02;
      group.add(wave);

      // Selection ring
      const selGeo = new THREE.RingGeometry(0.4, 0.45, 36);
      selGeo.rotateX(-Math.PI / 2);
      const selMat = new THREE.MeshBasicMaterial({
        color: 0xffffff,
        transparent: true,
        opacity: 0,
        side: THREE.DoubleSide,
      });
      const selRing = new THREE.Mesh(selGeo, selMat);
      selRing.position.y = 0.03;
      group.add(selRing);

      const arHeight = 1.15 + idx * 0.12;
      const stalkGeo = new THREE.BufferGeometry().setFromPoints([
        new THREE.Vector3(0, 0.1, 0),
        new THREE.Vector3(0, arHeight, 0),
      ]);
      const stalkMat = new THREE.LineBasicMaterial({
        color: t.colorHex,
        transparent: true,
        opacity: 0.85,
      });
      const stalk = new THREE.Line(stalkGeo, stalkMat);
      group.add(stalk);

      const diamondGeo = new THREE.OctahedronGeometry(0.18, 0);
      const diamondMat = new THREE.MeshBasicMaterial({
        color: t.colorHex,
        wireframe: true,
      });
      const diamond = new THREE.Mesh(diamondGeo, diamondMat);
      diamond.position.y = arHeight;
      group.add(diamond);

      const sightPos = new Float32Array([0, 0.03, 0, t.x, 0.03, t.z]);
      const sightGeo = new THREE.BufferGeometry();
      sightGeo.setAttribute('position', new THREE.BufferAttribute(sightPos, 3));
      const sightMat = new THREE.LineBasicMaterial({
        color: t.colorHex,
        transparent: true,
        opacity: 0.38,
      });
      const sightLine = new THREE.Line(sightGeo, sightMat);
      scene.add(sightLine);

      scene.add(group);
      return {
        target: t,
        group,
        wave,
        waveMat,
        selMat,
        stalkMat,
        diamond,
        sightGeo,
        sightMat,
        arHeight,
      };
    });

    let orbitOffset = 0;
    let dragging = false;
    let dragStartX = 0;
    let dragStartOrbit = 0;

    const onPointerDown = (e: PointerEvent) => {
      dragging = true;
      dragStartX = e.clientX;
      dragStartOrbit = orbitOffset;
    };
    const onPointerMove = (e: PointerEvent) => {
      const rect = container.getBoundingClientRect();
      if (dragging) {
        const dx = (e.clientX - dragStartX) / Math.max(rect.width, 1);
        orbitOffset = Math.max(-2.6, Math.min(2.6, dragStartOrbit - dx * 4.2));
      }
    };
    const onPointerUp = () => {
      dragging = false;
    };

    container.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth || 800;
      const h = container.clientHeight || 460;
      const isNarrow = w < 540;
      camera.fov = isNarrow ? 54 : 42;
      camera.position.z = isNarrow ? 7.4 : 5.4;
      camera.position.y = isNarrow ? 4.3 : 3.6;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    onResize();
    window.addEventListener('resize', onResize);

    let rafId = 0;
    let lastLabelSyncMs = -999;
    let lastSyncedFusion = -1;
    const projVec = new THREE.Vector3();

    const renderLoop = (nowMs: number) => {
      const tSec = nowMs * 0.001;
      const f = fusionRef.current / 100;

      // Rotate Pelorus radar ray
      sweepRay.rotation.y = -tSec * 0.75;

      // Smooth interactive camera orbit + subtle ambient drift
      const sway = prefersReduced ? 0 : Math.sin(tSec * 0.35) * 0.28;
      const targetCamX = orbitOffset + sway;
      camera.position.x += (targetCamX - camera.position.x) * 0.08;
      camera.lookAt(0, 0.35, -2.8);

      const w = container.clientWidth || 800;
      const h = container.clientHeight || 460;
      const padX = w < 540 ? 34 : 52;
      const minTopY = w < 540 ? 78 : 48;
      const shouldSyncLabels =
        nowMs - lastLabelSyncMs > 70 || Math.abs(fusionRef.current - lastSyncedFusion) >= 1;
      const nextLabels: Array<{ id: string; left: number; top: number; visible: boolean }> = [];

      targetNodes.forEach((node, i) => {
        // Gentle vessel glide on harbor grid (except moored buoy t5)
        const driftX = node.target.id === 't5' ? 0 : Math.sin(tSec * 0.45 + i * 1.4) * 0.28;
        const driftZ = node.target.id === 't5' ? 0 : Math.cos(tSec * 0.38 + i * 1.1) * 0.16;
        const curX = node.target.x + driftX;
        const curZ = node.target.z + driftZ;
        node.group.position.set(curX, 0, curZ);

        const posAttr = node.sightGeo.getAttribute('position') as THREE.BufferAttribute;
        posAttr.setXYZ(1, curX, 0.03, curZ);
        posAttr.needsUpdate = true;

        const pulse = 1 + ((tSec * 0.8 + i * 0.24) % 1) * 2.0;
        node.wave.scale.setScalar(pulse);
        node.waveMat.opacity = Math.max(0.08, (1 - (pulse - 1) / 2.0) * 0.7);

        node.selMat.opacity = selectedRef.current === node.target.id ? 0.85 : 0;

        node.stalkMat.opacity = f * 0.88;
        node.sightMat.opacity = f * 0.45;
        node.diamond.scale.setScalar(Math.max(0.01, f));
        node.diamond.position.y = 0.15 + (node.arHeight - 0.15) * f;
        node.diamond.rotation.y = tSec * 1.1 + i;

        if (shouldSyncLabels) {
          projVec.set(curX, node.diamond.position.y + 0.24, curZ);
          projVec.project(camera);
          const sx = Math.round((projVec.x * 0.5 + 0.5) * w);
          const sy = Math.round((-projVec.y * 0.5 + 0.5) * h);
          const inSafeBounds = sx > padX && sx < w - padX && sy > minTopY && sy < h - 76;
          nextLabels.push({
            id: node.target.id,
            left: sx,
            top: sy,
            visible: f > 0.28 && projVec.z < 1 && inSafeBounds,
          });
        }
      });

      if (shouldSyncLabels) {
        lastLabelSyncMs = nowMs;
        lastSyncedFusion = fusionRef.current;
        setProjectedLabels(nextLabels);
      }

      renderer.render(scene, camera);
      rafId = window.requestAnimationFrame(renderLoop);
    };

    rafId = window.requestAnimationFrame(renderLoop);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', onResize);
      container.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      renderer.dispose();
    };
  }, []);

  const activeTarget = TARGETS.find((t) => t.id === selectedId) ?? TARGETS[1];

  return (
    <div className={styles.stageWrap}>
      <div className={styles.topBadgeBar}>
        <span className={`mono ${styles.topBadge}`}>
          3D MERCATOR METER STAGE · DRAG SCENE TO ORBIT CAMERA
        </span>
        <span className={`mono ${styles.topBadge}`} style={{ color: 'var(--signal-daisy)' }}>
          CLICK ANY VESSEL TAG TO LOCK TELEMETRY
        </span>
      </div>

      <div className={styles.viewport} ref={mountRef} aria-label="3D AIS-to-AR harbor projection" />

      {!webglReady && (
        <div className={styles.fallbackCanvas} role="img" aria-label="2D AIS-to-AR sighting chart fallback">
          <svg viewBox="0 0 800 420" width="100%" height="100%">
            <rect width="800" height="420" fill="#081018" />
            <circle cx="400" cy="360" r="110" stroke="#E05A3A" strokeOpacity="0.4" fill="none" />
            <circle cx="400" cy="360" r="210" stroke="#C99A49" strokeOpacity="0.35" fill="none" />
            <circle cx="400" cy="360" r="310" stroke="#4B9CD3" strokeOpacity="0.3" fill="none" />
            {TARGETS.map((t) => {
              const px = 400 + t.x * 58;
              const py = 360 + t.z * 48;
              return (
                <g key={t.id} onClick={() => setSelectedId(t.id)} style={{ cursor: 'pointer' }}>
                  <line
                    x1="400"
                    y1="360"
                    x2={px}
                    y2={py}
                    stroke={t.cssColor}
                    strokeOpacity={(fusionStage / 100) * 0.65}
                  />
                  <circle cx={px} cy={py} r="7" fill={t.cssColor} />
                </g>
              );
            })}
            <circle cx="400" cy="360" r="7" fill="#2EC47A" />
          </svg>
        </div>
      )}

      {/* Projected AR HUD reticles anchored to 3D Three.js world coordinates */}
      <div className={styles.overlayLayer}>
        {TARGETS.map((t) => {
          const pos = projectedLabels.find((p) => p.id === t.id);
          if (!pos || !pos.visible) return null;
          const isSelected = t.id === activeTarget.id;
          return (
            <button
              key={t.id}
              type="button"
              id={`hero-vessel-marker-${t.id}`}
              className={`${styles.arTag} ${isSelected ? styles.arTagActive : ''}`}
              style={{
                left: `${pos.left}px`,
                top: `${pos.top}px`,
                borderColor: t.cssColor,
              }}
              onClick={() => setSelectedId(t.id)}
            >
              <span className={styles.arTagName}>
                {isSelected ? '◉ ' : ''}
                {t.name}
              </span>
              <span className={`mono ${styles.arTagMeta}`}>{t.distMi} mi</span>
            </button>
          );
        })}
      </div>

      {/* Bottom Instrument Control Bar */}
      <div className={styles.hudBar}>
        <div className={styles.selectedReadout}>
          <span className={styles.statusLed} style={{ backgroundColor: activeTarget.cssColor }} />
          <div>
            <div className={styles.readoutTitle}>
              {activeTarget.name}{' '}
              <span className="mono" style={{ opacity: 0.72 }}>
                MMSI {activeTarget.mmsi}
              </span>
            </div>
            <div className={`mono ${styles.readoutCoords}`}>
              AR(x: {(activeTarget.x * 420).toFixed(0)}m, z: {(activeTarget.z * 420).toFixed(0)}m) ·{' '}
              {activeTarget.distMi} mi · {activeTarget.hdg}
            </div>
          </div>
        </div>

        <div className={styles.sliderGroup}>
          <label htmlFor="hero-fusion-slider" className={`mono ${styles.sliderLabel}`}>
            SIGNAL FUSION: {fusionStage}%
          </label>
          <input
            id="hero-fusion-slider"
            type="range"
            min={0}
            max={100}
            value={fusionStage}
            onInput={(e) => {
              setSweeping(false);
              setFusionStage(Number((e.target as HTMLInputElement).value));
            }}
            onChange={(e) => {
              setSweeping(false);
              setFusionStage(Number(e.target.value));
            }}
            className={styles.rangeInput}
            aria-label="Scrub between raw VHF radio packets and projected 3D AR sightlines"
          />
          <button
            type="button"
            id="hero-fusion-replay-btn"
            className={`mono ${styles.sweepBtn}`}
            onClick={triggerFusionSweep}
          >
            {sweeping ? 'Sweeping…' : 'Replay 0→100%'}
          </button>
        </div>
      </div>
    </div>
  );
}
