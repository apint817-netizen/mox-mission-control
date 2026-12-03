import type { PointerEvent, ReactNode } from 'react';

interface SpotlightSurfaceProps {
  children: ReactNode;
  className?: string;
}

export function SpotlightSurface({ children, className = '' }: SpotlightSurfaceProps) {
  const handlePointerMove = (event: PointerEvent<HTMLDivElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;
    event.currentTarget.style.setProperty('--spot-x', `${x}px`);
    event.currentTarget.style.setProperty('--spot-y', `${y}px`);
  };

  return (
    <div onPointerMove={handlePointerMove} className={`spotlight-surface ${className}`}>
      {children}
    </div>
  );
}
