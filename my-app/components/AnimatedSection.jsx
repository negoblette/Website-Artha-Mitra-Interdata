'use client';
import { motion, useReducedMotion } from 'framer-motion';

export default function AnimatedSection({
  children,
  className = '',
  delay = 0,
  direction = 'up',
  duration = 0.45,
  once = true,
}) {
  const shouldReduceMotion = useReducedMotion();

  // Lighter entrance (same as the section reveal): short 24px offset and no blur filter,
  // which was expensive to animate on phones.
  const variants = {
    up: { y: 24, opacity: 0 },
    down: { y: -24, opacity: 0 },
    left: { x: -24, opacity: 0 },
    right: { x: 24, opacity: 0 },
    fade: { opacity: 0 },
  };

  const initialState = shouldReduceMotion
    ? { opacity: 1, x: 0, y: 0 }
    : variants[direction] || variants.up;

  const targetState = { opacity: 1, x: 0, y: 0 };

  return (
    <motion.div
      initial={initialState}
      animate={shouldReduceMotion ? targetState : undefined}
      whileInView={targetState}
      viewport={{ once, amount: 0.12, margin: '0px 0px -4% 0px' }}
      transition={{ duration: shouldReduceMotion ? 0.4 : duration, delay, ease: [0.22, 1, 0.36, 1] }}
      className={className}
    >
      {children}
    </motion.div>
  );
}
