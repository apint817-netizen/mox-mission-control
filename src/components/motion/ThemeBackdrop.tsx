import lightBackdrop from '../../assets/hero-backdrop-light.webp';
import darkBackdrop from '../../assets/hero-backdrop-dark.webp';

interface ThemeBackdropProps {
  variant?: 'hero' | 'band';
  lazy?: boolean;
}

export function ThemeBackdrop({ variant = 'hero', lazy = false }: ThemeBackdropProps) {
  const scrimClass = variant === 'hero' ? 'hero-backdrop-scrim' : 'band-backdrop-scrim';
  const loadingMode = lazy ? 'lazy' : 'eager';

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden select-none"
    >
      <img
        src={lightBackdrop}
        alt=""
        width={1408}
        height={768}
        loading={loadingMode}
        decoding="async"
        className="theme-backdrop-light absolute inset-0 h-full w-full object-cover object-right"
      />
      <img
        src={darkBackdrop}
        alt=""
        width={1408}
        height={768}
        loading={loadingMode}
        decoding="async"
        className="theme-backdrop-dark absolute inset-0 h-full w-full object-cover object-right"
      />
      <div className={`${scrimClass} absolute inset-0`} />
    </div>
  );
}
