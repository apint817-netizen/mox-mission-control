import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { Menu, Moon, Sun, X } from 'lucide-react';
import { useStudioTheme } from '../../lib/theme';

const NAV_ITEMS = [
  { to: '/', label: 'Миссии', end: true },
  { to: '/workflow', label: 'AI Workflow', end: false },
  { to: '/stack', label: 'Стек', end: false },
  { to: '/cases', label: 'Реальные кейсы', end: false },
];

export function SiteHeader() {
  const location = useLocation();
  const [openedPath, setOpenedPath] = useState<string | null>(null);
  const mobileOpen = openedPath === location.pathname;
  const menuButtonRef = useRef<HTMLButtonElement | null>(null);
  const { theme, toggleTheme } = useStudioTheme();

  useEffect(() => {
    if (!mobileOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpenedPath(null);
        menuButtonRef.current?.focus();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mobileOpen]);

  const themeToggleLabel =
    theme === 'light'
      ? 'Переключить на тёмную тему Graphite Dark'
      : 'Переключить на светлую тему Studio Light';

  return (
    <header className="sticky top-0 z-40 border-b border-[var(--border-subtle)] bg-[var(--bg-canvas)]/95 backdrop-blur-sm">
      <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-8">
        <Link
          to="/"
          className="flex min-h-[44px] items-center gap-3 rounded-[var(--radius-sm)] pr-2 transition-colors hover:text-[var(--accent-sand)]"
        >
          <span
            aria-hidden="true"
            className="inline-block h-2.5 w-2.5 rounded-xs bg-[var(--accent-sand)]"
          />
          <span className="flex flex-col">
            <span className="text-sm font-bold tracking-[0.08em] text-[var(--text-primary)] uppercase">
              MISSION CONTROL
            </span>
            <span className="type-mono-tag text-[11px] text-[var(--text-muted)]">
              SARKIS AVAKYAN · MOX_TEST_001
            </span>
          </span>
        </Link>

        {/* Desktop & Tablet Navigation */}
        <div className="hidden items-center gap-2 md:flex">
          <nav aria-label="Основная навигация" className="flex items-center gap-1">
            {NAV_ITEMS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  [
                    'inline-flex min-h-[44px] items-center rounded-[var(--radius-sm)] px-3.5 text-sm font-medium transition-colors',
                    isActive
                      ? 'border border-[var(--border-interactive)] bg-[var(--bg-surface-raised)] text-[var(--accent-sand)]'
                      : 'border border-transparent text-[var(--text-secondary)] hover:bg-[var(--bg-surface)] hover:text-[var(--text-primary)]',
                  ].join(' ')
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          <button
            type="button"
            data-testid="theme-toggle"
            onClick={toggleTheme}
            aria-label={themeToggleLabel}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-[var(--radius-sm)] border border-[var(--border-interactive)] bg-[var(--bg-surface)] px-3 text-xs font-medium text-[var(--text-primary)] transition-colors hover:border-[var(--accent-sand)] hover:text-[var(--accent-sand)]"
          >
            {theme === 'light' ? (
              <Moon size={14} aria-hidden="true" />
            ) : (
              <Sun size={14} aria-hidden="true" />
            )}
            <span className="type-mono-tag text-[11px]">
              {theme === 'light' ? 'Graphite Dark' : 'Studio Light'}
            </span>
          </button>
        </div>

        {/* Mobile Actions: Compact Theme Switch + Menu Trigger */}
        <div className="flex items-center gap-2 md:hidden">
          <button
            type="button"
            data-testid="theme-toggle-mobile"
            onClick={toggleTheme}
            aria-label={themeToggleLabel}
            className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-[var(--radius-sm)] border border-[var(--border-interactive)] bg-[var(--bg-surface)] px-2.5 text-[var(--text-primary)]"
          >
            {theme === 'light' ? (
              <Moon size={16} aria-hidden="true" />
            ) : (
              <Sun size={16} aria-hidden="true" />
            )}
          </button>

          <button
            ref={menuButtonRef}
            type="button"
            className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center gap-2 rounded-[var(--radius-sm)] border border-[var(--border-interactive)] bg-[var(--bg-surface)] px-3 text-sm font-medium text-[var(--text-primary)]"
            aria-expanded={mobileOpen}
            aria-controls="mobile-primary-nav"
            aria-label={mobileOpen ? 'Закрыть меню навигации' : 'Открыть меню навигации'}
            onClick={() =>
              setOpenedPath((prev) => (prev === location.pathname ? null : location.pathname))
            }
          >
            {mobileOpen ? <X size={18} aria-hidden="true" /> : <Menu size={18} aria-hidden="true" />}
            <span>Меню</span>
          </button>
        </div>
      </div>

      {mobileOpen && (
        <nav
          id="mobile-primary-nav"
          aria-label="Мобильная навигация"
          className="border-t border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-3 md:hidden"
        >
          <div className="flex flex-col gap-1.5">
            {NAV_ITEMS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  [
                    'flex min-h-[44px] items-center justify-between rounded-[var(--radius-sm)] px-3.5 text-base font-medium',
                    isActive
                      ? 'border border-[var(--border-interactive)] bg-[var(--bg-surface-raised)] text-[var(--accent-sand)]'
                      : 'text-[var(--text-secondary)] hover:bg-[var(--bg-surface-raised)] hover:text-[var(--text-primary)]',
                  ].join(' ')
                }
              >
                <span>{item.label}</span>
              </NavLink>
            ))}
          </div>
        </nav>
      )}
    </header>
  );
}
