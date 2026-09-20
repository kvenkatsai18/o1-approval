"use client";

import { animate, motion, useMotionValue, useTransform } from "framer-motion";
import { useEffect } from "react";

export function CountUp({ value }: { value: number }) {
  const mv = useMotionValue(0);
  const text = useTransform(mv, (v) => Math.round(v).toString());

  useEffect(() => {
    const controls = animate(mv, value, { type: "spring", stiffness: 60, damping: 18 });
    return () => controls.stop();
  }, [value, mv]);

  return <motion.span>{text}</motion.span>;
}
