import React, { useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';

interface AnimatedKpiCardProps {
  label: string;
  value: number;
  suffix?: string;
  sublabel: string;
  trendText?: string;
  trendTone?: 'positive' | 'warning' | 'neutral';
  icon: React.ReactNode;
  accent?: 'blue' | 'violet' | 'emerald' | 'amber' | 'rose';
  decimals?: number;
  delayIndex?: number;
  onClick?: () => void;
}

const ACCENT_MAP = {
  blue: {
    ring: 'hover:border-[#4F8CFF]/50',
    iconBg: 'bg-[#4F8CFF]/14 border-[#4F8CFF]/30 text-[#4F8CFF]',
    valueText: 'text-white',
    topGlow: 'from-[#4F8CFF]/45 via-[#4F8CFF]/10 to-transparent',
  },
  violet: {
    ring: 'hover:border-[#9270FF]/50',
    iconBg: 'bg-[#9270FF]/14 border-[#9270FF]/30 text-[#9270FF]',
    valueText: 'text-violet-200',
    topGlow: 'from-[#9270FF]/45 via-[#9270FF]/10 to-transparent',
  },
  emerald: {
    ring: 'hover:border-emerald-500/45',
    iconBg: 'bg-emerald-500/12 border-emerald-400/25 text-emerald-400',
    valueText: 'text-emerald-300',
    topGlow: 'from-emerald-500/35 via-emerald-400/10 to-transparent',
  },
  amber: {
    ring: 'hover:border-amber-500/45',
    iconBg: 'bg-amber-500/12 border-amber-400/25 text-amber-400',
    valueText: 'text-amber-300',
    topGlow: 'from-amber-500/35 via-amber-400/10 to-transparent',
  },
  rose: {
    ring: 'hover:border-rose-500/45',
    iconBg: 'bg-rose-500/12 border-rose-400/25 text-rose-400',
    valueText: 'text-rose-300',
    topGlow: 'from-rose-500/35 via-rose-400/10 to-transparent',
  },
};

const TREND_TONE_MAP = {
  positive: 'text-emerald-400',
  warning: 'text-amber-400',
  neutral: 'text-slate-400',
};

export const AnimatedKpiCard: React.FC<AnimatedKpiCardProps> = ({
  label,
  value,
  suffix = '',
  sublabel,
  trendText,
  trendTone = 'neutral',
  icon,
  accent = 'blue',
  decimals = 0,
  delayIndex = 0,
  onClick,
}) => {
  const prefersReducedMotion = useReducedMotion();
  const [displayValue, setDisplayValue] = useState<number>(value);
  const prevValueRef = useRef<number>(0);

  useEffect(() => {
    if (prefersReducedMotion) {
      setDisplayValue(value);
      prevValueRef.current = value;
      return;
    }

    const startValue = prevValueRef.current;
    const durationMs = 360;
    const startTime = performance.now();
    let rafId = 0;

    const tick = (now: number) => {
      const progress = Math.min(1, (now - startTime) / durationMs);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplayValue(startValue + (value - startValue) * eased);
      if (progress < 1) {
        rafId = requestAnimationFrame(tick);
      } else {
        prevValueRef.current = value;
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [value, prefersReducedMotion]);

  const theme = ACCENT_MAP[accent];
  const formatted =
    decimals > 0 ? displayValue.toFixed(decimals) : Math.round(displayValue).toString();

  return (
    <motion.div
      initial={prefersReducedMotion ? false : { opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        duration: 0.22,
        delay: prefersReducedMotion ? 0 : delayIndex * 0.04,
        ease: [0.16, 1, 0.3, 1],
      }}
      whileHover={prefersReducedMotion ? undefined : { y: -2 }}
      onClick={onClick}
      className={`relative overflow-hidden enterprise-card rounded-2xl p-5 transition-colors ${theme.ring} ${
        onClick ? 'cursor-pointer' : ''
      }`}
    >
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r ${theme.topGlow}`}
      />
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-medium text-slate-400 truncate">{label}</p>
          <p
            className={`mt-2 font-mono text-2xl sm:text-[28px] font-bold tracking-tight tabular-nums ${theme.valueText}`}
          >
            {formatted}
            {suffix && (
              <span className="text-sm font-medium text-slate-400 ml-0.5">{suffix}</span>
            )}
          </p>
        </div>
        <div
          className={`w-9 h-9 rounded-xl border flex items-center justify-center shrink-0 ${theme.iconBg}`}
        >
          {icon}
        </div>
      </div>

      <div className="mt-3 pt-2.5 border-t border-slate-800/70 flex items-center justify-between gap-2 text-[11px]">
        <span className="text-slate-400 truncate">{sublabel}</span>
        {trendText && (
          <span className={`font-medium whitespace-nowrap shrink-0 ${TREND_TONE_MAP[trendTone]}`}>
            {trendText}
          </span>
        )}
      </div>
    </motion.div>
  );
};
