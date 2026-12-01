"use client";

import { motion } from "framer-motion";

export const LUXURY_EASE = [0.16, 1, 0.3, 1];

export const VIEWPORT_ONCE = {
  once: true,
  amount: 0.16,
  margin: "0px 0px -55px 0px",
};

export const ScrollReveal = ({
  children,
  className = "",
  direction = "up",
  delay = 0,
  duration = 0.95,
  distance = 34,
}) => {
  const offset = {
    up: { y: distance, x: 0, scale: 1 },
    down: { y: -distance, x: 0, scale: 1 },
    left: { x: distance, y: 0, scale: 1 },
    right: { x: -distance, y: 0, scale: 1 },
    scale: { x: 0, y: 14, scale: 0.96 },
    none: { x: 0, y: 0, scale: 1 },
  }[direction] || { y: distance, x: 0, scale: 1 };

  return (
    <motion.div
      initial={{ opacity: 0, ...offset }}
      whileInView={{ opacity: 1, x: 0, y: 0, scale: 1 }}
      viewport={VIEWPORT_ONCE}
      transition={{
        duration,
        delay,
        ease: LUXURY_EASE,
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
};

export const StaggerContainer = ({
  children,
  className = "",
  stagger = 0.13,
  delayChildren = 0.08,
}) => (
  <motion.div
    initial="hidden"
    whileInView="visible"
    viewport={VIEWPORT_ONCE}
    variants={{
      hidden: {},
      visible: {
        transition: {
          staggerChildren: stagger,
          delayChildren,
        },
      },
    }}
    className={className}
  >
    {children}
  </motion.div>
);

export const StaggerItem = ({
  children,
  className = "",
  y = 28,
  duration = 0.85,
}) => (
  <motion.div
    variants={{
      hidden: { opacity: 0, y },
      visible: {
        opacity: 1,
        y: 0,
        transition: {
          duration,
          ease: LUXURY_EASE,
        },
      },
    }}
    className={className}
  >
    {children}
  </motion.div>
);
