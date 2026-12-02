'use client';

/**
 * Adapted from 21st.dev Bento Grid (id: 47373)
 * Features cursor-tracking radial spotlight, masked 1px border glow ring,
 * staggered viewport entrance, and smooth hover elevation.
 */
import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { motion, useMotionValue, useReducedMotion } from 'framer-motion';
import { cn } from '@/lib/utils';

const EASE_OUT = [0.22, 1, 0.36, 1];
const SPOT_SIZE = 320;

const GRID_COLS = {
  2: 'md:grid-cols-2',
  3: 'md:grid-cols-2 lg:grid-cols-3',
  4: 'md:grid-cols-2 lg:grid-cols-4',
};

const COL_SPAN = {
  1: '',
  2: 'md:col-span-2',
  3: 'lg:col-span-3',
  4: 'lg:col-span-4',
};

const ROW_SPAN = {
  1: '',
  2: 'lg:row-span-2',
};

export function BentoGrid({ children, columns = 3, animateOnView = true, className }) {
  return (
    <motion.div
      initial={animateOnView ? 'hidden' : false}
      whileInView="show"
      viewport={{ once: true, amount: 0.15 }}
      variants={{ show: { transition: { staggerChildren: 0.08 } } }}
      className={cn('grid grid-cols-1 gap-5', GRID_COLS[columns] || GRID_COLS[3], className)}
    >
      {children}
    </motion.div>
  );
}

export function BentoCard({
  title,
  description,
  icon,
  badge,
  visual,
  footer,
  href,
  cta,
  colSpan = 1,
  rowSpan = 1,
  spotlightColor = 'rgba(16, 185, 129, 0.55)',
  dark = false,
  className,
}) {
  const reduce = useReducedMotion();
  const [canHover, setCanHover] = useState(false);
  const [hovered, setHovered] = useState(false);

  useEffect(() => {
    if (typeof window !== 'undefined' && window.matchMedia) {
      setCanHover(window.matchMedia('(hover: hover) and (pointer: fine)').matches);
    }
  }, []);

  const x = useMotionValue(-SPOT_SIZE);
  const y = useMotionValue(-SPOT_SIZE);

  const onMove = (e) => {
    if (!canHover) return;
    const rect = e.currentTarget.getBoundingClientRect();
    x.set(e.clientX - rect.left - SPOT_SIZE / 2);
    y.set(e.clientY - rect.top - SPOT_SIZE / 2);
  };

  const itemVariants = {
    hidden: { opacity: 0, y: reduce ? 0 : 18 },
    show: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.5, ease: EASE_OUT },
    },
  };

  const spot = (opacityClass) => (
    <motion.span
      aria-hidden="true"
      style={{
        x,
        y,
        width: SPOT_SIZE,
        height: SPOT_SIZE,
        background: `radial-gradient(circle closest-side, ${spotlightColor}, transparent)`,
      }}
      className={cn('pointer-events-none absolute left-0 top-0 rounded-full', opacityClass)}
    />
  );

  return (
    <motion.article
      variants={itemVariants}
      onMouseMove={onMove}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      className={cn(
        'group/bento relative isolate flex flex-col justify-between overflow-hidden rounded-3xl border p-6 transition-all duration-300',
        dark
          ? 'border-white/12 bg-white/[0.05] text-white backdrop-blur-md hover:border-emerald-400/40 hover:bg-white/[0.08]'
          : 'border-slate-200/90 bg-white text-slate-900 shadow-[0_14px_38px_-12px_rgba(15,43,72,0.08)] hover:-translate-y-1 hover:shadow-[0_24px_54px_-14px_rgba(13,92,58,0.16)]',
        COL_SPAN[colSpan],
        ROW_SPAN[rowSpan],
        className
      )}
    >
      {canHover && (
        <>
          <span
            aria-hidden="true"
            className={cn(
              'pointer-events-none absolute inset-0 -z-10 overflow-hidden transition-opacity duration-300',
              hovered ? 'opacity-20' : 'opacity-0'
            )}
          >
            {spot('')}
          </span>
          <span
            aria-hidden="true"
            className={cn(
              'pointer-events-none absolute inset-0 z-20 overflow-hidden rounded-[inherit] p-[1.5px] transition-opacity duration-300 [mask-composite:exclude] [mask:linear-gradient(#000_0_0)_content-box,linear-gradient(#000_0_0)]',
              hovered ? 'opacity-100' : 'opacity-0'
            )}
          >
            {spot('opacity-90')}
          </span>
        </>
      )}

      {visual && <div className="relative mb-5 overflow-hidden rounded-2xl">{visual}</div>}

      <div className="flex flex-1 flex-col justify-between">
        <div>
          {(icon || badge) && (
            <div className="mb-4 flex items-center justify-between gap-3">
              {icon && (
                <span
                  className={cn(
                    'inline-flex size-11 shrink-0 items-center justify-center rounded-2xl border transition-transform duration-300 group-hover/bento:scale-105',
                    dark
                      ? 'border-emerald-400/30 bg-emerald-400/15 text-emerald-300'
                      : 'border-emerald-500/25 bg-emerald-500/10 text-[#0d5c3a]'
                  )}
                >
                  {icon}
                </span>
              )}
              {badge}
            </div>
          )}

          {title &&
            (typeof title === 'string' ? (
              <h3
                className={cn(
                  'font-serif text-2xl font-bold leading-snug tracking-tight',
                  dark ? 'text-white' : 'text-[#082117]'
                )}
              >
                {title}
              </h3>
            ) : (
              <div>{title}</div>
            ))}

          {description &&
            (typeof description === 'string' ? (
              <p
                className={cn(
                  'mt-2 text-[0.94rem] leading-relaxed',
                  dark ? 'text-slate-300' : 'text-slate-600'
                )}
              >
                {description}
              </p>
            ) : (
              <div className="mt-2">{description}</div>
            ))}
        </div>

        {(footer || (href && cta)) && (
          <div className="mt-5 pt-4 border-t border-dashed border-current/15">
            {footer || (
              <Link
                href={href}
                className={cn(
                  'inline-flex items-center gap-1.5 text-sm font-bold no-underline transition-colors',
                  dark ? 'text-emerald-300 hover:text-white' : 'text-[#0d5c3a] hover:text-emerald-600'
                )}
              >
                <span>{cta}</span>
                <ArrowUpRight className="size-4 transition-transform duration-200 group-hover/bento:translate-x-0.5 group-hover/bento:-translate-y-0.5" />
              </Link>
            )}
          </div>
        )}
      </div>
    </motion.article>
  );
}
