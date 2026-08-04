import { motion } from "motion/react";
import type { ReactNode } from "react";

/** Aceternity-style aurora blobs behind content. */
export function AuroraBackground({
  children,
  className = "",
}: {
  children?: ReactNode;
  className?: string;
}) {
  return (
    <div className={`relative overflow-hidden ${className}`}>
      <motion.div
        className="blob -left-24 -top-32 h-[26rem] w-[26rem] bg-primary/50"
        animate={{ x: [0, 40, -20, 0], y: [0, 30, -10, 0], scale: [1, 1.1, 0.95, 1] }}
        transition={{ duration: 18, repeat: Infinity, ease: "easeInOut" }}
      />
      <motion.div
        className="blob -right-20 top-10 h-[24rem] w-[24rem] bg-sun/60"
        animate={{ x: [0, -30, 20, 0], y: [0, 40, 10, 0], scale: [1, 0.92, 1.08, 1] }}
        transition={{ duration: 22, repeat: Infinity, ease: "easeInOut" }}
      />
      <motion.div
        className="blob bottom-[-8rem] left-1/3 h-[22rem] w-[22rem] bg-teal/50"
        animate={{ x: [0, 30, -30, 0], y: [0, -20, 20, 0] }}
        transition={{ duration: 26, repeat: Infinity, ease: "easeInOut" }}
      />
      <div className="relative">{children}</div>
    </div>
  );
}
