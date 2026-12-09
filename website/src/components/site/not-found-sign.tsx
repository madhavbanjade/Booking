"use client";
/* eslint-disable @next/next/no-html-link-for-pages -- global 404 is outside the app router; <Link> cannot navigate from it */

import { ArrowLeft, Wrench } from "lucide-react";
import { motion, MotionConfig } from "motion/react";
import { Button } from "@/src/components/ui/button";

/** 404: a site sign drops in on its two wires and settles with a swing. */
export function NotFoundSign() {
  return (
    <MotionConfig reducedMotion="user">
      <section className="site-404">
        <div className="site-container site-404-inner">
          <motion.div
            className="site-404-sign"
            style={{ transformOrigin: "50% -120px" }}
            initial={{ y: -260, rotate: 0 }}
            animate={{ y: 0, rotate: [0, -6, 4, -2, 1, 0] }}
            transition={{ y: { type: "spring", stiffness: 120, damping: 14 }, rotate: { duration: 2.2, delay: 0.35, ease: "easeOut" } }}
          >
            <span className="site-404-wire is-left" aria-hidden="true" />
            <span className="site-404-wire is-right" aria-hidden="true" />
            <strong>404</strong>
            <span>Work zone</span>
          </motion.div>
          <div className="site-404-copy">
            <h1>Nothing built here yet.</h1>
            <p>This page doesn&apos;t exist or has moved. Head back home or browse what we build.</p>
            <div className="site-404-actions">
              <Button asChild><a href="/"><ArrowLeft aria-hidden /> Back to home</a></Button>
              <Button asChild variant="outline"><a href="/services"><Wrench aria-hidden /> View services</a></Button>
            </div>
          </div>
        </div>
      </section>
    </MotionConfig>
  );
}
