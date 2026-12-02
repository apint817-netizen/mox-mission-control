import React from 'react';
import { Link } from 'react-router-dom';
import { SiteHeader } from './SiteHeader';

export function PageShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-dvh flex-col">
      <a href="#main-content" className="skip-link">
        Перейти к основному содержимому
      </a>
      <SiteHeader />
      <main id="main-content" className="flex-1">
        {children}
      </main>
      <footer className="border-t border-[var(--border-subtle)] bg-[var(--bg-canvas)] py-6">
        <div className="mx-auto flex max-w-[1440px] flex-col gap-3 px-4 text-xs text-[var(--text-muted)] sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
            <span className="type-mono-tag text-[var(--text-secondary)]">MISSION CONTROL</span>
            <span>Саркис Авакян · Тестовое задание для MOX Creative Studio</span>
          </div>
          <div className="flex flex-wrap items-center gap-4">
            <Link to="/workflow" className="hover:text-[var(--accent-sand)]">
              AI Workflow
            </Link>
            <Link to="/stack" className="hover:text-[var(--accent-sand)]">
              Стек
            </Link>
            <Link to="/cases" className="hover:text-[var(--accent-sand)]">
              Реальные кейсы
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
