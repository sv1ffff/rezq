'use client';

import { useEffect } from 'react';
import gsap from 'gsap';
import { toArabicDigits } from '@/lib/format';

/**
 * The one authored motion moment of the journal: the rules draw out,
 * the rows rise in reading order, and the strip numbers count up.
 */
export default function JournalMotion() {
  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) return;

    const ctx = gsap.context(() => {
      gsap.from('[data-rule]', {
        scaleX: 0,
        duration: 0.9,
        ease: 'power4.out',
        stagger: 0.08,
        transformOrigin: 'center center',
      });

      gsap.from('[data-wordmark]', {
        opacity: 0,
        y: 18,
        filter: 'blur(6px)',
        duration: 1,
        ease: 'power3.out',
        delay: 0.05,
      });

      const rows = gsap.utils.toArray<HTMLElement>('[data-row]');
      if (rows.length) {
        gsap.from(rows, {
          opacity: 0,
          y: 16,
          filter: 'blur(3px)',
          duration: 0.62,
          ease: 'power3.out',
          stagger: 0.055,
          delay: 0.18,
          clearProps: 'filter',
        });
      }

      gsap.utils.toArray<HTMLElement>('[data-count]').forEach((el) => {
        const target = Number(el.dataset.count ?? '0');
        const suffix = el.dataset.suffix ?? '';
        const prefix = el.dataset.prefix ?? '';
        const proxy = { value: 0 };
        gsap.to(proxy, {
          value: target,
          duration: 1.1,
          ease: 'power2.out',
          delay: 0.2,
          onUpdate: () => {
            el.textContent = `${prefix}${toArabicDigits(Math.round(proxy.value))}${suffix}`;
          },
        });
      });

      gsap.utils.toArray<HTMLElement>('[data-bar]').forEach((el) => {
        const ratio = Number(el.dataset.bar ?? '0');
        gsap.fromTo(
          el,
          { scaleX: 0 },
          { scaleX: Math.max(0.02, ratio), duration: 0.9, ease: 'power3.out', delay: 0.25, transformOrigin: 'right center' },
        );
      });
    });

    return () => ctx.revert();
  }, []);

  return null;
}
