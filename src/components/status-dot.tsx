"use client";

import { motion } from "framer-motion";
import { memo } from "react";

function StatusDotImpl() {
  return (
    <span className="relative flex size-2">
      <motion.span
        className="absolute inline-flex size-full rounded-full bg-emerald-500"
        animate={{ scale: [1, 2.4], opacity: [0.5, 0] }}
        transition={{ duration: 1.6, repeat: Infinity, ease: "easeOut" }}
      />
      <span className="relative inline-flex size-2 rounded-full bg-emerald-600" />
    </span>
  );
}

export const StatusDot = memo(StatusDotImpl);
