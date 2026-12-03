import type { PointerEvent, ReactNode } from 'react';

interface SpotlightSurfaceProps {
  children: ReactNode;
  className?: string;
  tilt?: boolean;
}

export function SpotlightSurface({
  children,
  className = '',
  tilt = false,
}: SpotlightSurfaceProps) {
  const handlePointerMove = (event: PointerEvent<HTMLDivElement>) => {
    const el = event.currentTarget;
    const rect = el.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;
    el.style.setProperty('--spot-x', `${x}px`);
    el.style.setProperty('--spot-y', `${y}px`);

    if (tilt && rect.width > 0 && rect.height > 0) {
      const nx = x / rect.width - 0.5;
      const ny = y / rect.height - 0.5;
      // Restrained studio tilt (max +/- 1.4 deg)
      el.style.setProperty('--tilt-rx', `${(-ny * 2.6).toFixed(2)}deg`);
      el.style.setProperty('--tilt-ry', `${(nx * 2.6).toFixed(2)}deg`);
    }
  };

  const handlePointerLeave = (event: PointerEvent<HTMLDivElement>) => {
    if (!tilt) return;
    event.currentTarget.style.setProperty('--tilt-rx', '0deg');
    event.currentTarget.style.setProperty('--tilt-ry', '0deg');
  };

  return (
    <div
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className={['spotlight-surface', tilt ? 'hero-tilt-surface' : '', className]
        .filter(Boolean)
        .join(' ')}
    >
      {children}
    </div>
  );
}
