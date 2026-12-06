'use client';

import React, { useEffect, useRef, useState } from 'react';
import styles from './ManimFigure.module.css';

interface ManimFigureProps {
  id: string;
  videoSrc: string;
  posterSrc: string;
  title: string;
  caption: string;
}

export function ManimFigure({ id, videoSrc, posterSrc, title, caption }: ManimFigureProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [playing, setPlaying] = useState<boolean>(false);

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const el = videoRef.current;
    if (!el || prefersReduced) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            el.play()
              .then(() => setPlaying(true))
              .catch(() => setPlaying(false));
          } else {
            el.pause();
            setPlaying(false);
          }
        });
      },
      { threshold: 0.35 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const togglePlay = () => {
    const el = videoRef.current;
    if (!el) return;
    if (el.paused) {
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
    el.currentTime = 0;
    el.play()
      .then(() => setPlaying(true))
      .catch(() => setPlaying(false));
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
        src={videoSrc}
        poster={posterSrc}
        muted
        loop
        playsInline
        preload="metadata"
        aria-label={title}
      />

      <figcaption className={styles.caption}>{caption}</figcaption>
    </figure>
  );
}
