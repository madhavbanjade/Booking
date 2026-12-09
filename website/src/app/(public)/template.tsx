"use client";

import { motion, MotionConfig } from "motion/react";
import type { ReactNode } from "react";

/** Re-mounts on every navigation, so each page's content eases in once it has loaded. */
export default function PublicTemplate({ children }: { children: ReactNode }) {
  return (
    <MotionConfig reducedMotion="user">
      <motion.div initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}>
        {children}
      </motion.div>
    </MotionConfig>
  );
}
