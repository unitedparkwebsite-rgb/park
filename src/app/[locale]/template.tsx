"use client";

import { motion } from "framer-motion";
import type { ReactNode } from "react";

export default function Template({ children }: { children: ReactNode }) {
  return (
    <motion.div
      initial={{ opacity: 0.94 }}
      animate={{ opacity: 1 }}
      transition={{
        duration: 0.24,
        ease: "easeOut",
      }}
      className="flex min-h-screen flex-col"
    >
      {children}
    </motion.div>
  );
}
