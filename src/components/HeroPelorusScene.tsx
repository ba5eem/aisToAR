'use client';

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
    x: 2.9,
    z: -3.7,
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
    x: 4.9,
    z: -5.8,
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
    x: 0.7,
    z: -1.7,
    distMi: 0.26,
    hdg: 'MOORED · AID',
    tier: 'near',
    colorHex: 0x2ec47a,
    cssColor: '#2EC47A',
  },
];

export function HeroPelorusScene() {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [fusionStage, setFusionStage] = useState<number>(100); // 0 = raw VHF chaos, 100 = full AR lock
  const [selectedId, setSelectedId] = useState<string>('t2');
  const [webglReady, setWebglReady] = useState<boolean>(true);
  const [projectedLabels, setProjectedLabels] = useState<
    Array<{ id: string; left: number; top: number; visible: boolean }>
  >([]);
  const fusionRef = useRef<number>(100);

  useEffect(() => {
    fusionRef.current = fusionStage;
  }, [fusionStage]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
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
    scene.fog = new THREE.FogExp2(0x081018, 0.055);

    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 100);
    camera.position.set(0, 3.6, 5.4);
    camera.lookAt(0, 0.2, -2.6);

    // Subtle Mercator sea grid
    const grid = new THREE.GridHelper(22, 22, 0x244666, 0x132638);
    grid.position.y = -0.02;
    scene.add(grid);

    // Concentric Haversine range rings (1 mi, 2 mi, 3 mi cutoff)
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

    // Observer Pelorus origin node
    const originRingGeo = new THREE.RingGeometry(0.32, 0.38, 48);
    originRingGeo.rotateX(-Math.PI / 2);
    const originRing = new THREE.Mesh(
      originRingGeo,
      new THREE.MeshBasicMaterial({ color: 0x2ec47a, side: THREE.DoubleSide })
    );
    scene.add(originRing);

    // 16-wind compass tick marks around observer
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

    // Build vessel hulls, AR vertical stalks, diamond beacons, and sightlines
    const targetNodes = TARGETS.map((t, idx) => {
      const group = new THREE.Group();
      group.position.set(t.x, 0, t.z);

      // Minimalist naval hull silhouette on water plane
      const hullGeo = new THREE.ConeGeometry(0.16, 0.52, 4);
      hullGeo.rotateX(Math.PI / 2);
      hullGeo.rotateY(idx * 0.7);
      const hullMat = new THREE.MeshBasicMaterial({ color: 0x97a9ba, wireframe: true });
      const hull = new THREE.Mesh(hullGeo, hullMat);
      hull.position.y = 0.08;
      group.add(hull);

      // Radio pulse ring on water
      const waveGeo = new THREE.RingGeometry(0.24, 0.28, 36);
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

      // AR vertical elevation stalk + floating ViroReact diamond marker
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

      const diamondGeo = new THREE.OctahedronGeometry(0.17, 0);
      const diamondMat = new THREE.MeshBasicMaterial({
        color: t.colorHex,
        wireframe: true,
      });
      const diamond = new THREE.Mesh(diamondGeo, diamondMat);
      diamond.position.y = arHeight;
      group.add(diamond);

      // Pelorus sightline from observer origin (0,0,0) to vessel
      const sightGeo = new THREE.BufferGeometry().setFromPoints([
        new THREE.Vector3(0, 0.03, 0),
        new THREE.Vector3(t.x, 0.03, t.z),
      ]);
      const sightMat = new THREE.LineBasicMaterial({
        color: t.colorHex,
        transparent: true,
        opacity: 0.35,
      });
      const sightLine = new THREE.Line(sightGeo, sightMat);
      scene.add(sightLine);

      scene.add(group);
      return { target: t, group, wave, waveMat, stalkMat, diamond, diamondMat, sightMat, arHeight };
    });

    let pointerX = 0;
    const onPointerMove = (e: PointerEvent) => {
      const rect = container.getBoundingClientRect();
      pointerX = ((e.clientX - rect.left) / Math.max(rect.width, 1) - 0.5) * 2;
    };
    container.addEventListener('pointermove', onPointerMove);

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth || 800;
      const h = container.clientHeight || 460;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', onResize);

    // Intro cinematic sweep from raw signal (15%) -> structured AR lock (100%)
    let introFrame = prefersReduced ? 90 : 0;
    let rafId = 0;
    const projVec = new THREE.Vector3();

    const renderLoop = (nowMs: number) => {
      const tSec = nowMs * 0.001;
      if (!prefersReduced && introFrame < 75) {
        introFrame += 1;
        const eased = 1 - Math.pow(1 - introFrame / 75, 3);
        fusionRef.current = Math.round(18 + eased * 82);
      }

      const f = fusionRef.current / 100;

      // Subtle azimuth sway
      const targetCamX = prefersReduced ? 0 : pointerX * 0.95 + Math.sin(tSec * 0.28) * 0.25;
      camera.position.x += (targetCamX - camera.position.x) * 0.05;
      camera.lookAt(0, 0.35, -2.8);

      const w = container.clientWidth || 800;
      const h = container.clientHeight || 460;
      const nextLabels: Array<{ id: string; left: number; top: number; visible: boolean }> = [];

      targetNodes.forEach((node, i) => {
        const pulse = prefersReduced ? 1 : 1 + ((tSec * 0.7 + i * 0.25) % 1) * 1.9;
        node.wave.scale.setScalar(pulse);
        node.waveMat.opacity = Math.max(0.08, (1 - (pulse - 1) / 1.9) * 0.65);

        node.stalkMat.opacity = f * 0.85;
        node.sightMat.opacity = f * 0.42;
        node.diamond.scale.setScalar(Math.max(0.01, f));
        if (!prefersReduced) {
          node.diamond.rotation.y = tSec * 0.9 + i;
        }

        // Project 3D AR diamond anchor into 2D screen overlay coordinates
        projVec.set(node.target.x, node.arHeight + 0.24, node.target.z);
        projVec.project(camera);
        const sx = (projVec.x * 0.5 + 0.5) * w;
        const sy = (-projVec.y * 0.5 + 0.5) * h;
        const inSafeBounds = sx > 56 && sx < w - 56 && sy > 36 && sy < h - 72;
        nextLabels.push({
          id: node.target.id,
          left: sx,
          top: sy,
          visible: f > 0.38 && projVec.z < 1 && inSafeBounds,
        });
      });

      setProjectedLabels(nextLabels);
      renderer.render(scene, camera);

      if (!prefersReduced) {
        rafId = window.requestAnimationFrame(renderLoop);
      }
    };

    rafId = window.requestAnimationFrame(renderLoop);
    if (prefersReduced) {
      // Re-render when slider changes in reduced motion mode
      const interval = window.setInterval(() => renderLoop(0), 250);
      return () => {
        window.cancelAnimationFrame(rafId);
        window.clearInterval(interval);
        window.removeEventListener('resize', onResize);
        container.removeEventListener('pointermove', onPointerMove);
        renderer.dispose();
      };
    }

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', onResize);
      container.removeEventListener('pointermove', onPointerMove);
      renderer.dispose();
    };
  }, []);

  const activeTarget = TARGETS.find((t) => t.id === selectedId) ?? TARGETS[1];

  return (
    <div className={styles.stageWrap}>
      <div className={styles.viewport} ref={mountRef} aria-label="3D Pelorus VHF-to-AR harbor projection" />

      {!webglReady && (
        <div className={styles.fallbackCanvas} role="img" aria-label="2D Pelorus sighting chart fallback">
          <svg viewBox="0 0 800 420" width="100%" height="100%">
            <rect width="800" height="420" fill="#081018" />
            <circle cx="400" cy="360" r="110" stroke="#E05A3A" strokeOpacity="0.4" fill="none" />
            <circle cx="400" cy="360" r="210" stroke="#C99A49" strokeOpacity="0.35" fill="none" />
            <circle cx="400" cy="360" r="310" stroke="#4B9CD3" strokeOpacity="0.3" fill="none" />
            {TARGETS.map((t) => {
              const px = 400 + t.x * 58;
              const py = 360 + t.z * 48;
              return (
                <g key={t.id}>
                  <line x1="400" y1="360" x2={px} y2={py} stroke={t.cssColor} strokeOpacity="0.5" />
                  <circle cx={px} cy={py} r="6" fill={t.cssColor} />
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
              <span className={styles.arTagName}>{t.name}</span>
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
            onChange={(e) => setFusionStage(Number(e.target.value))}
            className={styles.rangeInput}
            aria-label="Scrub between raw VHF radio packets and projected 3D AR sightlines"
          />
        </div>
      </div>
    </div>
  );
}
