import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';

interface RevealBlockProps {
  children: ReactNode;
  className?: string;
  delayMs?: number;
  as?: 'div' | 'section';
}

function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return true;
  }
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export function RevealBlock({
  children,
  className = '',
  delayMs = 0,
  as = 'div',
}: RevealBlockProps) {
  const ref = useRef<HTMLDivElement | null>(null);
  const [visible, setVisible] = useState<boolean>(() => prefersReducedMotion());

  useEffect(() => {
    if (visible) return;
    const node = ref.current;
    if (!node) return;

    if (typeof IntersectionObserver === 'undefined') {
      const frame = requestAnimationFrame(() => setVisible(true));
      return () => cancelAnimationFrame(frame);
    }

    const rect = node.getBoundingClientRect();
    if (rect.top <= window.innerHeight * 1.05) {
      const frame = requestAnimationFrame(() => setVisible(true));
      return () => cancelAnimationFrame(frame);
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setVisible(true);
            observer.disconnect();
            break;
          }
        }
      },
      { rootMargin: '120px 0px', threshold: 0.02 },
    );

    observer.observe(node);
    // Guarantee full-page static captures & fast jumps never stall with hidden blocks
    const safetyTimer = window.setTimeout(() => {
      setVisible(true);
      observer.disconnect();
    }, 850);

    return () => {
      window.clearTimeout(safetyTimer);
      observer.disconnect();
    };
  }, [visible]);

  const Tag = as;
  const style = delayMs > 0 ? ({ '--reveal-delay': `${delayMs}ms` } as CSSProperties) : undefined;

  return (
    <Tag
      ref={ref}
      style={style}
      className={['reveal-block', visible ? 'is-visible' : '', className].filter(Boolean).join(' ')}
    >
      {children}
    </Tag>
  );
}
