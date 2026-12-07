import React, { useEffect, useRef, useState } from 'react';
import { decodeAivdmSentence, encodeSyntheticType1Aivdm } from '@/lib/syntheticAis';
import styles from './DaisyHardwareSim.module.css';

type DaisyStateMode = 'heartbeat' | 'valid-packet' | 'crc-noise' | 'usb-sleep';

const DEFAULT_VALID_FRAME = encodeSyntheticType1Aivdm({
  mmsi: '367400210',
  lat: 21.3012,
  lon: -157.8745,
  sog: 8.4,
  cog: 282,
  hdg: 280,
  navStatusCode: 0,
  channel: 'A',
});

const BUOY_SAMPLE_FRAME = encodeSyntheticType1Aivdm({
  mmsi: '993692030',
  lat: 21.3007,
  lon: -157.8802,
  sog: 0.0,
  cog: 0,
  hdg: undefined, // Encodes hdg=511 (Not Available)
  navStatusCode: 5,
  channel: 'B',
});

export function DaisyHardwareSim() {
  const [stateMode, setStateMode] = useState<DaisyStateMode>('valid-packet');
  const [nmeaInput, setNmeaInput] = useState<string>(DEFAULT_VALID_FRAME);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const decoded = decodeAivdmSentence(nmeaInput);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    const W = 240;
    const H = 68;

    const drawPixelRect = (x: number, y: number, w: number, h: number, color: string) => {
      ctx.fillStyle = color;
      ctx.fillRect(Math.floor(x), Math.floor(y), Math.floor(w), Math.floor(h));
    };

    const drawLedMatrix = (cx: number, cy: number, activeColor: string | null, label: string) => {
      drawPixelRect(cx - 12, cy - 12, 24, 24, '#132334');
      drawPixelRect(cx - 10, cy - 10, 20, 20, '#060c13');
      if (activeColor) {
        drawPixelRect(cx - 7, cy - 7, 14, 14, activeColor);
        drawPixelRect(cx - 3, cy - 3, 6, 6, '#ffffff');
      } else {
        drawPixelRect(cx - 6, cy - 6, 12, 12, '#1a2836');
      }
      ctx.fillStyle = '#97A9BA';
      ctx.font = '9px monospace';
      ctx.fillText(label, cx - 18, cy + 23);
    };

    const render = (ms: number) => {
      const t = ms * 0.001;
      ctx.imageSmoothingEnabled = false;
      drawPixelRect(0, 0, W, H, '#070e16');

      for (let y = 0; y < H; y += 4) {
        drawPixelRect(0, y, W, 1, 'rgba(255,255,255,0.02)');
      }

      let chAColor: string | null = null;
      let chBColor: string | null = null;

      if (stateMode === 'heartbeat') {
        const on = (t % 2.2) < 0.18;
        chAColor = on ? '#2EC47A' : null;
        chBColor = ((t + 1.1) % 2.2) < 0.18 ? '#2EC47A' : null;
      } else if (stateMode === 'valid-packet') {
        const onA = (t % 1.0) < 0.34;
        const onB = ((t + 0.5) % 1.0) < 0.3;
        chAColor = onA ? '#2EC47A' : null;
        chBColor = onB ? '#2EC47A' : null;
      } else if (stateMode === 'crc-noise') {
        const on = (t % 1.1) < 0.45;
        chAColor = on ? '#E05A3A' : null;
        chBColor = null;
      } else if (stateMode === 'usb-sleep') {
        const on = Math.floor(t * 7) % 2 === 0;
        chAColor = on ? '#E05A3A' : null;
        chBColor = on ? '#E05A3A' : null;
      }

      drawLedMatrix(36, 26, chAColor, 'CH A 87B');
      drawLedMatrix(96, 26, chBColor, 'CH B 88B');

      // Animated quantized 6-bit bitstream waterfall on right half
      drawPixelRect(136, 8, 94, 48, '#0b1622');
      const bits = decoded.bitSlices?.map((s) => s.rawBits).join('') ?? '101001110010110101001010';
      for (let r = 0; r < 5; r++) {
        for (let c = 0; c < 14; c++) {
          const idx = (r * 14 + c + Math.floor(t * 9)) % bits.length;
          const isOne = bits[idx] === '1';
          const color =
            stateMode === 'crc-noise' || stateMode === 'usb-sleep' || !decoded.validChecksum
              ? isOne
                ? '#E05A3A'
                : '#231416'
              : isOne
              ? '#2EC47A'
              : '#132838';
          drawPixelRect(142 + c * 6, 13 + r * 8, 4, 5, color);
        }
      }

      rafId = window.requestAnimationFrame(render);
    };

    rafId = window.requestAnimationFrame(render);
    return () => window.cancelAnimationFrame(rafId);
  }, [stateMode, decoded.bitSlices, decoded.validChecksum]);

  const selectDiagnosticMode = (mode: DaisyStateMode) => {
    setStateMode(mode);
    if (mode === 'valid-packet' || mode === 'heartbeat') {
      setNmeaInput(DEFAULT_VALID_FRAME);
    } else if (mode === 'crc-noise') {
      setNmeaInput(DEFAULT_VALID_FRAME.slice(0, -2) + 'FF');
    }
  };

  return (
    <div className={`instrument-frame ${styles.card}`}>
      <div className={styles.topRow}>
        <div>
          <strong className={styles.heading}>
            dAISy Dual-Channel VHF Hardware &amp; 6-Bit Frame Inspector
          </strong>
          <p className={styles.sub}>
            Interactive hardware state diagnostic documented in <code className="mono">DAISY.md</code>{' '}
            paired with live ITU-R M.1371 bit-slicing.
          </p>
        </div>

        <canvas
          ref={canvasRef}
          width={240}
          height={68}
          className={styles.pixelCanvas}
          aria-label="Quantized dAISy dual-channel VHF LED and bitstream matrix"
        />
      </div>

      {/* 4 hardware states from DAISY.md */}
      <div className={styles.modeRow} role="group" aria-label="dAISy hardware LED state">
        <button
          type="button"
          id="daisy-mode-valid"
          className="segmented-btn"
          aria-pressed={stateMode === 'valid-packet'}
          onClick={() => selectDiagnosticMode('valid-packet')}
        >
          Long Green (Valid Packet)
        </button>
        <button
          type="button"
          id="daisy-mode-heartbeat"
          className="segmented-btn"
          aria-pressed={stateMode === 'heartbeat'}
          onClick={() => selectDiagnosticMode('heartbeat')}
        >
          5s Green Heartbeat
        </button>
        <button
          type="button"
          id="daisy-mode-crc"
          className="segmented-btn"
          aria-pressed={stateMode === 'crc-noise'}
          onClick={() => selectDiagnosticMode('crc-noise')}
        >
          Long Red (CRC Fail)
        </button>
        <button
          type="button"
          id="daisy-mode-sleep"
          className="segmented-btn"
          aria-pressed={stateMode === 'usb-sleep'}
          onClick={() => selectDiagnosticMode('usb-sleep')}
        >
          Fast Red (macOS USB Sleep)
        </button>
      </div>

      <div className={styles.stateExplain}>
        {stateMode === 'valid-packet' && (
          <span>
            <strong>DAISY.md §3.1 — Long GREEN flash (250ms):</strong> Packet passed HDLC CRC and
            NMEA XOR checksum (<code className="mono">*{decoded.expectedChecksum}</code>) and
            streamed over <code className="mono">/dev/tty.usbmodem*</code> into{' '}
            <code className="mono">AIS_Decoder.js</code>.
          </span>
        )}
        {stateMode === 'heartbeat' && (
          <span>
            <strong>DAISY.md §3.1 — Short GREEN flash every 5s:</strong> Receiver is alive in
            listen mode across 161.975 / 162.025 MHz, awaiting in-range vessel broadcasts (triggering{' '}
            <code className="mono">tempObj</code> seed fallback if <code className="mono">arr</code>{' '}
            is empty).
          </span>
        )}
        {stateMode === 'crc-noise' && (
          <span>
            <strong>DAISY.md §3.1 — Long RED flash:</strong> RF interference or out-of-range vessel
            corrupted the frame; expected checksum{' '}
            <code className="mono">*{decoded.expectedChecksum}</code>, so the frame is discarded
            before AR projection.
          </span>
        )}
        {stateMode === 'usb-sleep' && (
          <span>
            <strong>DAISY.md §3.1 — Fast regular blinking RED:</strong> Host laptop slept and
            dropped USB CDC-ACM enumeration—one of the primary field failures that motivated moving
            to a dedicated headless Raspberry Pi Zero W (<code className="mono">rpi</code> branch).
          </span>
        )}
      </div>

      <div className={styles.inputRow}>
        <div className={styles.inputLabelRow}>
          <label htmlFor="nmea-live-input" className={`mono ${styles.inputLabel}`}>
            RAW !AIVDM SENTENCE (EDITABLE OR CLICK SAMPLE):
          </label>
          <div className={styles.sampleBtns}>
            <button
              type="button"
              id="daisy-sample-tug"
              className={`mono ${styles.sampleBtn}`}
              onClick={() => {
                setStateMode('valid-packet');
                setNmeaInput(DEFAULT_VALID_FRAME);
              }}
            >
              Load Tug Malama
            </button>
            <button
              type="button"
              id="daisy-sample-buoy"
              className={`mono ${styles.sampleBtn}`}
              onClick={() => {
                setStateMode('valid-packet');
                setNmeaInput(BUOY_SAMPLE_FRAME);
              }}
            >
              Load Buoy (hdg=511)
            </button>
            <button
              type="button"
              id="daisy-sample-corrupt"
              className={`mono ${styles.sampleBtn}`}
              onClick={() => {
                setStateMode('crc-noise');
                setNmeaInput(DEFAULT_VALID_FRAME.slice(0, -2) + 'FF');
              }}
            >
              Corrupt Checksum
            </button>
          </div>
        </div>
        <input
          id="nmea-live-input"
          type="text"
          value={nmeaInput}
          onChange={(e) => setNmeaInput(e.target.value)}
          className={`mono ${styles.nmeaInput}`}
          spellCheck={false}
        />
      </div>

      {decoded.validChecksum && decoded.bitSlices ? (
        <div className={styles.sliceGrid}>
          {decoded.bitSlices.map((s) => (
            <div key={s.field} className={styles.sliceCell}>
              <div className={styles.sliceHeader}>
                <span>{s.field}</span>
                <span className="mono">{s.bitRange}</span>
              </div>
              <div className={`mono ${styles.sliceBits}`}>{s.rawBits}</div>
              <div className={`mono ${styles.sliceVal}`}>{s.decodedValue}</div>
            </div>
          ))}
        </div>
      ) : (
        <div className={styles.invalidBanner}>
          Frame rejected by XOR checksum verifier — expected{' '}
          <code className="mono">*{decoded.expectedChecksum}</code>. Click{' '}
          <strong>Load Tug Malama</strong> or <strong>Long Green (Valid Packet)</strong> to restore
          a valid 168-bit Class A frame.
        </div>
      )}
    </div>
  );
}
