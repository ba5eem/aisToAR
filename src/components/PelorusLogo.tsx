import React from 'react';

interface PelorusLogoProps {
  size?: number;
  showWordmark?: boolean;
}

export function PelorusLogo({ size = 30, showWordmark = true }: PelorusLogoProps) {
  return (
    <span
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: '0.68rem',
        lineHeight: 1,
      }}
    >
      <svg
        width={size}
        height={size}
        viewBox="0 0 64 64"
        fill="none"
        aria-hidden="true"
        style={{ flexShrink: 0 }}
      >
        <circle cx="32" cy="32" r="27" stroke="currentColor" strokeWidth="1.5" strokeOpacity="0.55" />
        <circle
          cx="32"
          cy="32"
          r="19"
          stroke="#4B9CD3"
          strokeWidth="1.1"
          strokeDasharray="2 3"
          strokeOpacity="0.65"
        />
        <line x1="32" y1="2" x2="32" y2="9" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        <line x1="32" y1="55" x2="32" y2="62" stroke="currentColor" strokeWidth="1.4" strokeOpacity="0.55" />
        <line x1="2" y1="32" x2="9" y2="32" stroke="currentColor" strokeWidth="1.4" strokeOpacity="0.55" />
        <line x1="55" y1="32" x2="62" y2="32" stroke="currentColor" strokeWidth="1.4" strokeOpacity="0.55" />
        <line x1="10" y1="36" x2="54" y2="36" stroke="#4B9CD3" strokeWidth="1.2" strokeOpacity="0.8" />
        <line
          x1="19"
          y1="47"
          x2="45"
          y2="19"
          stroke="#E05A3A"
          strokeWidth="2.3"
          strokeLinecap="round"
        />
        <polygon points="45,13.5 50,19 45,24.5 40,19" fill="#081018" stroke="#E05A3A" strokeWidth="1.9" />
        <circle cx="32" cy="36" r="2.8" fill="#2EC47A" />
      </svg>
      {showWordmark && (
        <span style={{ display: 'flex', flexDirection: 'column', gap: '0.16rem', whiteSpace: 'nowrap' }}>
          <span
            style={{
              fontWeight: 700,
              fontSize: '0.94rem',
              letterSpacing: '0.09em',
              color: 'var(--text-on-dark)',
            }}
          >
            PELORUS
          </span>
          <span
            style={{
              fontSize: '0.62rem',
              letterSpacing: '0.05em',
              color: 'var(--text-muted-dark)',
            }}
          >
            BY CYCLEBYTE
          </span>
        </span>
      )}
    </span>
  );
}
