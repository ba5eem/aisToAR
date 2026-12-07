import React, { useEffect, useRef, useState } from 'react';
import { useAppRouter } from '@/lib/router';
import styles from './ManimFigure.module.css';

interface ManimFigureProps {
  id: string;
  videoSrc: string;
  posterSrc: string;
  title: string;
  caption: string;
}

export function ManimFigure({ id, videoSrc, posterSrc, title, caption }: ManimFigureProps) {
  const { resolveAsset } = useAppRouter();
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [playing, setPlaying] = useState<boolean>(true);
  const [progressPct, setProgressPct] = useState<number>(0);

  const resolvedVideo = resolveAsset(videoSrc);
  const resolvedPoster = resolveAsset(posterSrc);

  useEffect(() => {
    const el = videoRef.current;
    if (!el) return;

    const tryPlay = () => {
      el.muted = true;
      el.play()
        .then(() => setPlaying(true))
        .catch(() => setPlaying(false));
    };

    tryPlay();

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting && el.paused) {
            tryPlay();
          }
        });
      },
      { threshold: 0.2 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [resolvedVideo]);

  const togglePlay = () => {
    const el = videoRef.current;
    if (!el) return;
    if (el.paused) {
      el.muted = true;
      el.play()
        .then(() => setPlaying(true))
        .catch(() => setPlaying(false));
    } else {
      el.pause();
      setPlaying(false);
    }
  };

  const replay = () => {
    const el = videoRef.current;
    if (!el) return;
    try {
      el.currentTime = 0;
    } catch {
      // Ignore if metadata still buffering
    }
    setProgressPct(0);
    el.muted = true;
    el.play()
      .then(() => setPlaying(true))
      .catch(() => setPlaying(false));
  };

  const handleTimeUpdate = () => {
    const el = videoRef.current;
    if (!el || !Number.isFinite(el.duration) || el.duration <= 0) return;
    setProgressPct(Math.min(100, Math.max(0, (el.currentTime / el.duration) * 100)));
  };

  return (
    <figure className={`instrument-frame ${styles.figure}`} id={id}>
      <div className={styles.headerBar}>
        <span className={`mono ${styles.title}`}>{title}</span>
        <div className={styles.controls}>
          <button
            type="button"
            id={`${id}-toggle-btn`}
            className={`mono ${styles.ctrlBtn}`}
            onClick={togglePlay}
          >
            {playing ? 'Pause' : 'Play'}
          </button>
          <button
            type="button"
            id={`${id}-replay-btn`}
            className={`mono ${styles.ctrlBtn}`}
            onClick={replay}
          >
            Replay ↺
          </button>
        </div>
      </div>

      <video
        ref={videoRef}
        className={styles.video}
        src={resolvedVideo}
        poster={resolvedPoster}
        autoPlay
        muted
        loop
        playsInline
        preload="auto"
        onClick={togglePlay}
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onTimeUpdate={handleTimeUpdate}
        aria-label={title}
      />

      <div className={styles.progressTrack} aria-hidden="true">
        <div className={styles.progressFill} style={{ width: `${progressPct.toFixed(1)}%` }} />
      </div>

      <figcaption className={styles.caption}>{caption}</figcaption>
    </figure>
  );
}
