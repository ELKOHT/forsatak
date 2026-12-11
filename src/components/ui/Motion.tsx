import React from 'react';
import { useAnimatedCounter, useInView, usePrefersReducedMotion } from '../../hooks/useMotion';

interface ScrollRevealProps {
  children: React.ReactNode;
  className?: string;
  delayMs?: number;
  direction?: 'up' | 'down' | 'scale' | 'none';
}

/**
 * Reveals its children with a smooth GPU-friendly transition upon entering the viewport.
 */
export const ScrollReveal: React.FC<ScrollRevealProps> = ({
  children,
  className = '',
  delayMs = 0,
  direction = 'up',
}) => {
  const { ref, inView } = useInView<HTMLDivElement>();
  const reduced = usePrefersReducedMotion();

  const hiddenTransform =
    direction === 'up'
      ? 'translate-y-5'
      : direction === 'down'
      ? '-translate-y-5'
      : direction === 'scale'
      ? 'scale-[0.97]'
      : '';

  return (
    <div
      ref={ref}
      style={reduced ? undefined : { transitionDelay: `${delayMs}ms` }}
      className={`transition-all duration-600 ease-out ${
        inView || reduced
          ? 'opacity-100 translate-y-0 scale-100'
          : `opacity-0 ${hiddenTransform}`
      } ${className}`}
    >
      {children}
    </div>
  );
};

interface AnimatedCounterProps {
  value: number;
  suffix?: string;
  prefix?: string;
  durationMs?: number;
  className?: string;
}

/**
 * Counts smoothly up to the target integer when scrolled into view.
 */
export const AnimatedCounter: React.FC<AnimatedCounterProps> = ({
  value,
  suffix = '',
  prefix = '',
  durationMs = 1100,
  className = '',
}) => {
  const { ref, inView } = useInView<HTMLSpanElement>({ threshold: 0.25 });
  const current = useAnimatedCounter(value, inView, durationMs);

  return (
    <span ref={ref} className={`tabular-nums ${className}`}>
      {prefix}
      {current.toLocaleString()}
      {suffix}
    </span>
  );
};

interface AnimatedProgressBarProps {
  value: number;
  max?: number;
  barClassName?: string;
  trackClassName?: string;
  delayMs?: number;
}

/**
 * Smoothly fills a progress bar from 0 to its percentage when revealed.
 */
export const AnimatedProgressBar: React.FC<AnimatedProgressBarProps> = ({
  value,
  max = 100,
  barClassName = 'bg-gradient-to-r from-[#047857] to-[#10B981]',
  trackClassName = 'h-2.5 w-full overflow-hidden rounded-full bg-[#EEF3F0]',
  delayMs = 80,
}) => {
  const { ref, inView } = useInView<HTMLDivElement>({ threshold: 0.15 });
  const reduced = usePrefersReducedMotion();
  const pct = Math.max(0, Math.min(100, (value / max) * 100));

  return (
    <div ref={ref} className={trackClassName}>
      <div
        style={{
          width: inView || reduced ? `${pct}%` : '0%',
          transitionDelay: reduced ? '0ms' : `${delayMs}ms`,
        }}
        className={`h-full rounded-full transition-[width] duration-700 ease-out ${barClassName}`}
      />
    </div>
  );
};

export const PageTransition: React.FC<{ routeKey: string; children: React.ReactNode }> = ({
  routeKey,
  children,
}) => {
  return (
    <div key={routeKey} className="animate-page-enter">
      {children}
    </div>
  );
};

export const SkeletonAthleteCard: React.FC = () => (
  <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5 space-y-4 shadow-xs">
    <div className="flex items-start justify-between gap-3">
      <div className="flex items-center gap-3">
        <div className="h-12 w-12 rounded-2xl skeleton-shimmer" />
        <div className="space-y-2">
          <div className="h-4 w-32 rounded-md skeleton-shimmer" />
          <div className="h-3 w-24 rounded-md skeleton-shimmer" />
        </div>
      </div>
      <div className="h-9 w-9 rounded-xl skeleton-shimmer" />
    </div>
    <div className="flex gap-2">
      <div className="h-5 w-24 rounded-full skeleton-shimmer" />
      <div className="h-5 w-28 rounded-full skeleton-shimmer" />
    </div>
    <div className="space-y-2">
      <div className="h-3 w-full rounded skeleton-shimmer" />
      <div className="h-3 w-4/5 rounded skeleton-shimmer" />
    </div>
    <div className="h-14 w-full rounded-xl skeleton-shimmer" />
    <div className="flex items-center justify-between pt-2 border-t border-[#E2E8F0]">
      <div className="h-4 w-24 rounded skeleton-shimmer" />
      <div className="h-8 w-28 rounded-lg skeleton-shimmer" />
    </div>
  </div>
);

export const RouteLoadingFallback: React.FC = () => (
  <div className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-6 animate-fade-in">
    <div className="h-36 w-full rounded-3xl skeleton-shimmer" />
    <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
      <SkeletonAthleteCard />
      <SkeletonAthleteCard />
      <SkeletonAthleteCard />
    </div>
  </div>
);
