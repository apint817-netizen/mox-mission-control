import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, CheckCircle2, ExternalLink, ShieldAlert } from 'lucide-react';
import { isMissionId, MISSION_BY_ID, MISSIONS } from '../../data/missions';
import { useMissionContext } from '../../app/useMissionContext';
import { generateReport } from '../../engine/report';
import { COMPETENCY_BY_ID } from '../../data/competencies';
import { EVIDENCE_BY_ID } from '../../data/evidence';
import { LiveSystemGraph } from '../system-graph/LiveSystemGraph';
import { RevealBlock } from '../../components/motion/RevealBlock';

const DEFAULT_READINESS = {
  label: 'UNVERIFIED · ПРОВЕРКИ НЕ ЗАВЕРШЕНЫ',
  tone: 'border-[var(--status-warning)] bg-[var(--status-warning-tint)] text-[var(--status-warning)]',
  summary: 'Решения зафиксированы, но сценарии Release Gate ещё не прогнаны.',
};

const READINESS_META: Record<string, { label: string; tone: string; summary: string }> = {
  release_ready: {
    label: 'RELEASE READY · ГОТОВ К РЕЛИЗУ',
    tone: 'border-[var(--status-verified)] bg-[var(--status-verified-tint)] text-[var(--status-verified)]',
    summary: 'Все применимые критические и рабочие проверки текущей конфигурации успешно пройдены.',
  },
  pilot_ready: {
    label: 'PILOT READY · ОГРАНИЧЕННЫЙ ПИЛОТ',
    tone: 'border-[var(--accent-sand)] bg-[var(--accent-sand-tint)] text-[var(--accent-sand)]',
    summary: 'Критических блокировок нет, но часть контура вынесена из пилота или остаются минорные проверки.',
  },
  blocked: {
    label: 'BLOCKED · ВЫПУСК ЗАБЛОКИРОВАН',
    tone: 'border-[var(--status-critical)] bg-[var(--status-critical-tint)] text-[var(--status-critical)]',
    summary: 'В контуре обнаружены неподтверждённые критические риски либо выпуск осознанно отложен.',
  },
  unverified: DEFAULT_READINESS,
};

export function MissionReportPage() {
  const { id } = useParams<{ id: string }>();
  const { states } = useMissionContext();

  const missionId = isMissionId(id) ? id : null;
  const mission = missionId ? MISSION_BY_ID[missionId] : null;
  const state = missionId ? states[missionId] : null;

  if (!mission || !state || !missionId) {
    return (
      <div className="mx-auto max-w-[960px] px-4 py-12 sm:px-6">
        <div className="surface-panel p-6">
          <h1 className="type-mission-title">Отчёт не найден</h1>
          <p className="mt-2 text-sm text-[var(--text-secondary)]">
            Проверьте адрес миссии или начните прохождение с главной страницы.
          </p>
          <Link
            to="/"
            className="mt-5 inline-flex min-h-[44px] items-center gap-2 rounded-[var(--radius-sm)] border border-[var(--accent-sand)] bg-[var(--accent-sand)] px-4 py-2 text-sm font-bold text-[var(--accent-cta-text)]"
          >
            <span>К списку миссий</span>
          </Link>
        </div>
      </div>
    );
  }

  // Zero-Fake guard: unfinished mission NEVER renders a fabricated report
  if (!state.completed) {
    return (
      <div className="mx-auto max-w-[960px] px-4 py-12 sm:px-6">
        <section className="surface-panel p-6 sm:p-8">
          <p className="type-mono-tag text-[var(--status-warning)]">ОТЧЁТ ЕЩЁ НЕ СФОРМИРОВАН</p>
          <h1 className="type-mission-title mt-2">
            Миссия «{mission.title}» ещё не завершена
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-[var(--text-secondary)]">
            Итоговый Mission Report строится только на основе ваших фактических решений и проверок в Release Gate — пустой или вымышленный отчёт не показывается.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link
              to={`/mission/${missionId}`}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-[var(--radius-sm)] border border-[var(--accent-sand)] bg-[var(--accent-sand)] px-5 py-2.5 text-sm font-bold text-[var(--accent-cta-text)]"
            >
              <span>Продолжить миссию</span>
              <ArrowRight size={16} aria-hidden="true" />
            </Link>
            <Link
              to="/"
              className="inline-flex min-h-[44px] items-center gap-2 rounded-[var(--radius-sm)] border border-[var(--border-interactive)] bg-[var(--bg-surface-raised)] px-4 py-2.5 text-sm font-medium text-[var(--text-primary)]"
            >
              <ArrowLeft size={16} aria-hidden="true" />
              <span>На главную</span>
            </Link>
          </div>
        </section>
      </div>
    );
  }

  const report = generateReport(state, mission);
  const readinessInfo = READINESS_META[report.readiness] ?? DEFAULT_READINESS;
  const otherMissions = MISSIONS.filter((m) => m.id !== missionId);

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-8 sm:px-6 lg:px-8 lg:py-12">
      {/* Block 1: Header & Verdict */}
      <section className="border-b border-[var(--border-subtle)] pb-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="type-mono-tag text-[var(--accent-sand)]">
              MISSION REPORT · {mission.code} · {mission.title}
            </p>
            <h1 className="type-mission-title mt-1.5">
              Итог спроектированной конфигурации
            </h1>
          </div>
          <Link
            to={`/mission/${missionId}`}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-[var(--radius-sm)] border border-[var(--border-interactive)] bg-[var(--bg-surface)] px-4 py-2 text-xs font-medium text-[var(--text-primary)] hover:border-[var(--accent-sand)]"
          >
            <ArrowLeft size={14} aria-hidden="true" />
            <span>Вернуться и изменить решения</span>
          </Link>
        </div>

        <div className={`mt-5 rounded-[var(--radius-md)] border p-4 sm:p-5 ${readinessInfo.tone}`}>
          <p className="type-mono-tag text-xs font-semibold">{readinessInfo.label}</p>
          <p className="mt-1 text-sm">{readinessInfo.summary}</p>
          <p className="mt-2 text-xs opacity-85">{report.simulationDisclaimer}</p>
        </div>
      </section>

      {/* Block 2 & 3: Selected Decisions + Live Snapshot of System */}
      <section className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="surface-panel p-5 sm:p-6 lg:col-span-6">
          <p className="type-mono-tag text-[var(--accent-sand)]">2. ПРИНЯТЫЕ РЕШЕНИЯ ПО ЭТАПАМ</p>
          <ol className="mt-4 space-y-4">
            {report.decisions.map((decision, idx) => (
              <li
                key={decision.phaseId}
                className="border-l-2 border-[var(--border-interactive)] pl-4"
              >
                <p className="type-mono-tag text-[10px] text-[var(--text-muted)]">
                  0{idx + 1} · {decision.phaseTitle}
                </p>
                <h2 className="mt-0.5 text-base font-semibold text-[var(--text-primary)]">
                  {decision.optionTitle}
                </h2>
                <p className="mt-1 text-xs leading-relaxed text-[var(--text-secondary)]">
                  {decision.description}
                </p>
              </li>
            ))}
          </ol>
        </div>

        <div className="lg:col-span-6">
          <LiveSystemGraph
            snapshot={report.graph}
            lastChangeSummary={`Итоговый снимок архитектуры (${report.architecture.activeModules.length} модулей, ${report.graph.nodes.length} узлов).`}
          />
        </div>
      </section>

      {/* Block 4 & 5: Release Gate Findings + Architectural Tradeoffs */}
      <RevealBlock>
        <section className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="surface-panel p-5 sm:p-6 lg:col-span-6">
          <p className="type-mono-tag text-[var(--accent-sand)]">
            4. ФАКТЫ И РЕЗУЛЬТАТЫ ПРОВЕРОК RELEASE GATE
          </p>
          {report.verificationResults.length === 0 ? (
            <p className="mt-3 text-sm text-[var(--text-muted)]">
              Проверки Release Gate ещё не запускались.
            </p>
          ) : (
            <ul className="mt-4 space-y-3">
              {report.verificationResults.map((res) => (
                <li
                  key={res.riskId}
                  className="rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3 text-xs"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="type-mono-tag text-[11px] text-[var(--text-muted)]">
                      {res.riskId}
                    </span>
                    <span
                      className={[
                        'inline-flex items-center gap-1 font-semibold',
                        res.passed ? 'text-[var(--status-verified)]' : 'text-[var(--status-critical)]',
                      ].join(' ')}
                    >
                      {res.passed ? (
                        <CheckCircle2 size={13} aria-hidden="true" />
                      ) : (
                        <ShieldAlert size={13} aria-hidden="true" />
                      )}
                      <span>{res.passed ? 'Пройдено' : 'Дефект / Не пройдено'}</span>
                    </span>
                  </div>
                  <p className="mt-1.5 text-[var(--text-primary)]">{res.observed}</p>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="surface-panel p-5 sm:p-6 lg:col-span-6">
          <p className="type-mono-tag text-[var(--accent-sand)]">
            5. АРХИТЕКТУРНЫЕ КОМПРОМИССЫ И ОГРАНИЧЕНИЯ
          </p>
          <div className="mt-4 space-y-4">
            {report.tradeoffs.map((item) => (
              <div
                key={item.phaseId}
                className="rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3.5 text-xs"
              >
                <p className="font-semibold text-[var(--text-primary)]">{item.choiceTitle}</p>
                <p className="mt-1 text-[var(--status-verified)]">
                  + {item.advantages.join(' · ')}
                </p>
                <p className="mt-1 text-[var(--text-muted)]">
                  − {item.tradeoffs.join(' · ')}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>
      </RevealBlock>

      {/* Block 6: Why Work With Sarkis (>= 3 reasons tied to choices) */}
      <RevealBlock delayMs={80}>
        <section className="mt-8 surface-panel p-5 sm:p-6">
        <p className="type-mono-tag text-[var(--accent-sand)]">
          6. ПОЧЕМУ СО МНОЙ СТОИТ РАБОТАТЬ (РАСКРЫТЫЕ КОМПЕТЕНЦИИ: {report.competencyIds.length})
        </p>
        <div
          className={[
            'mt-4 grid grid-cols-1 gap-4 md:grid-cols-2',
            report.competencyIds.length === 4 || report.competencyIds.length <= 2
              ? ''
              : 'lg:grid-cols-3',
          ].join(' ')}
        >
          {report.competencyIds.map((compId) => {
            const comp = COMPETENCY_BY_ID[compId];
            if (!comp) return null;
            return (
              <article
                key={comp.id}
                className="rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-4"
              >
                <h3 className="text-sm font-semibold text-[var(--text-primary)]">{comp.title}</h3>
                <p className="mt-1.5 text-xs leading-relaxed text-[var(--text-secondary)]">
                  {comp.summary}
                </p>
              </article>
            );
          })}
        </div>
      </section>
      </RevealBlock>

      {/* Block 7: Real Evidence & Next Navigation */}
      <section className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="surface-panel p-5 sm:p-6 lg:col-span-7">
          <p className="type-mono-tag text-[var(--accent-sand)]">7. ПОДТВЕРЖДЁННАЯ ОПОРА В РЕАЛЬНЫХ ПРОЕКТАХ</p>
          <div className="mt-4 space-y-3">
            {report.evidenceIds.map((evId) => {
              const ev = EVIDENCE_BY_ID[evId];
              if (!ev) return null;
              return (
                <div
                  key={ev.id}
                  className="rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3.5 text-xs"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <strong className="text-sm text-[var(--text-primary)]">{ev.title}</strong>
                    <span className="type-mono-tag text-[10px] text-[var(--status-verified)]">
                      {ev.verificationStatus} · {ev.environment}
                    </span>
                  </div>
                  <p className="mt-1 text-[var(--text-secondary)]">{ev.claim}</p>
                  {ev.publicUrl && (
                    <a
                      href={ev.publicUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="mt-2 inline-flex items-center gap-1 text-[var(--accent-sand)] hover:underline"
                    >
                      <span>{ev.publicUrl}</span>
                      <ExternalLink size={12} aria-hidden="true" />
                    </a>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        <div className="surface-panel flex flex-col justify-between p-5 sm:p-6 lg:col-span-5">
          <div>
            <p className="type-mono-tag text-[var(--accent-sand)]">СЛЕДУЮЩИЕ РАЗДЕЛЫ</p>
            <h2 className="mt-1.5 text-lg font-bold text-[var(--text-primary)]">
              Продолжить исследование
            </h2>
            <p className="mt-1.5 text-xs leading-relaxed text-[var(--text-secondary)]">
              Посмотрите реальный процесс разработки этого приложения в разделе AI Workflow, изучите обоснование стека или пройдите другую миссию.
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              <Link
                to="/workflow"
                className="inline-flex min-h-[44px] items-center rounded-[var(--radius-sm)] border border-[var(--accent-sand)] bg-[var(--accent-sand)] px-4 py-2 text-xs font-bold text-[var(--accent-cta-text)]"
              >
                Открыть AI Workflow
              </Link>
              <Link
                to="/stack"
                className="inline-flex min-h-[44px] items-center rounded-[var(--radius-sm)] border border-[var(--border-interactive)] bg-[var(--bg-surface-raised)] px-4 py-2 text-xs font-medium text-[var(--text-primary)]"
              >
                Стек и архитектура
              </Link>
            </div>
          </div>

          <div className="mt-6 border-t border-[var(--border-subtle)] pt-4">
            <p className="type-mono-tag mb-2 text-[10px] text-[var(--text-muted)]">ДРУГИЕ МИССИИ</p>
            <div className="flex flex-wrap gap-2">
              {otherMissions.map((m) => (
                <Link
                  key={m.id}
                  to={`/mission/${m.id}`}
                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-1.5 text-xs font-medium text-[var(--text-primary)] hover:border-[var(--accent-sand)]"
                >
                  <span>{m.title}</span>
                  <ArrowRight size={13} aria-hidden="true" />
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
