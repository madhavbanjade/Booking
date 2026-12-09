"use client";

import { motion, MotionConfig } from "motion/react";

const loop = { duration: 2.4, repeat: Infinity, repeatDelay: 0.3, ease: "easeOut" } as const;
const windows = [[295, 255], [323, 255], [295, 289], [323, 289]];

/** Loading screen: the BuildCo mark assembles itself (trowel, roof, windows) over a page-shaped skeleton. */
export function PageLoader({ banner = true }: { banner?: boolean }) {
  const mark = (
    <svg viewBox="126 146 334 334" className="site-loader-mark" aria-hidden="true">
      <motion.g initial={{ y: 40, opacity: 0 }} animate={{ y: [40, 0, 0, 0], opacity: [0, 1, 1, 0] }} transition={{ ...loop, times: [0, 0.2, 0.85, 1] }}>
        <path fill="currentColor" stroke="currentColor" strokeWidth="22" strokeLinejoin="round" d="M213 247 L145 375 H284 Z" />
        <rect fill="currentColor" x="205" y="386" width="16" height="22" />
        <rect fill="currentColor" x="192" y="405" width="41" height="65" rx="5" />
      </motion.g>
      <motion.path
        fill="none" stroke="currentColor" strokeWidth="14" strokeLinejoin="round"
        d="M248 185h32v28L320 156 453 335H414V316L320 189 262 271H248Z"
        initial={{ pathLength: 0 }}
        animate={{ pathLength: [0, 0, 1, 1, 1], opacity: [1, 1, 1, 1, 0] }}
        transition={{ ...loop, times: [0, 0.15, 0.5, 0.85, 1] }}
      />
      {windows.map(([x, y], i) => (
        <motion.rect
          key={i} className="mark-window" x={x} y={y} width="24" height="26"
          style={{ transformBox: "fill-box", transformOrigin: "center" }}
          initial={{ scale: 0 }}
          animate={{ scale: [0, 0, 1, 1, 0] }}
          transition={{ ...loop, times: [0, 0.5 + i * 0.06, 0.6 + i * 0.06, 0.85, 1] }}
        />
      ))}
    </svg>
  );

  return (
    <MotionConfig reducedMotion="user">
      <div className="site-skeleton" role="status" aria-live="polite">
        <span className="site-sr-only">Loading…</span>
        {banner ? (
          <div className="site-skeleton-banner">
            <div className="site-container site-loader-row">
              {mark}
              <div className="site-loader-lines"><span /><span /><span /></div>
            </div>
          </div>
        ) : (
          <div className="site-loader-inline">{mark}</div>
        )}
        <div className="site-container site-skeleton-body"><span /><span /><span /></div>
      </div>
    </MotionConfig>
  );
}
