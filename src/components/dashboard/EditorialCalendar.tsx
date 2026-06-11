'use client';

import { useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { calendarEvents } from '@/lib/data';
import type { CalendarEvent } from '@/lib/types';

const DAYS = ['Lun 20', 'Mar 21', 'Mer 22', 'Jeu 23', 'Ven 24', 'Sam 25', 'Dim 26'];
const TODAY_INDEX = 2;
const START_HOUR = 9;
const END_HOUR = 14;
const ROW_PX = 48;

function eventColor(event: CalendarEvent) {
  if (event.status === 'failed') return 'border-danger/40 bg-red-50 text-red-800';
  if (event.status === 'published') return 'border-success/40 bg-emerald-50 text-emerald-800';
  return event.platform === 'linkedin'
    ? 'border-linkedin/30 bg-blue-50 text-blue-900'
    : 'border-instagram/30 bg-pink-50 text-pink-900';
}

function hourLabel(hour: number) {
  const h = Math.floor(hour);
  const m = Math.round((hour - h) * 60);
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

const legend = [
  { label: 'LinkedIn', color: 'bg-linkedin' },
  { label: 'Instagram', color: 'bg-instagram' },
  { label: 'Publié', color: 'bg-success' },
  { label: 'Programmé', color: 'bg-primary' },
  { label: 'Erreur', color: 'bg-danger' },
];

export default function EditorialCalendar({ compact = true }: { compact?: boolean }) {
  const [view, setView] = useState<'jour' | 'semaine' | 'mois'>('semaine');
  const hours = Array.from({ length: END_HOUR - START_HOUR + 1 }, (_, i) => START_HOUR + i);

  return (
    <section className="card flex flex-col p-5">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4">
        <div className="flex items-center gap-3">
          <h2 className="text-h3">Calendrier éditorial</h2>
          <div className="flex items-center gap-1">
            <button className="rounded-lg border border-gray-200 p-1.5 text-gray-500 transition hover:bg-gray-50">
              <ChevronLeft size={15} />
            </button>
            <button className="rounded-lg border border-gray-200 p-1.5 text-gray-500 transition hover:bg-gray-50">
              <ChevronRight size={15} />
            </button>
          </div>
          <button className="rounded-lg border border-gray-200 px-3 py-1.5 text-xs font-medium text-gray-600 transition hover:bg-gray-50">
            Aujourd&apos;hui
          </button>
        </div>
        <div className="flex rounded-lg bg-gray-100 p-0.5">
          {(['jour', 'semaine', 'mois'] as const).map((v) => (
            <button
              key={v}
              onClick={() => setView(v)}
              className={`rounded-md px-3.5 py-1.5 text-xs font-medium capitalize transition ${
                view === v ? 'bg-white text-gray-900 shadow-soft' : 'text-gray-500'
              }`}
            >
              {v}
            </button>
          ))}
        </div>
      </div>

      <p className="pb-2 text-xs font-medium text-gray-400">Mai 2024</p>

      {/* Grid */}
      <div className="overflow-x-auto">
        <div className="min-w-[680px]">
          {/* Day headers */}
          <div className="grid grid-cols-[52px_repeat(7,1fr)] border-b border-gray-100 pb-2">
            <span />
            {DAYS.map((d, i) => (
              <span
                key={d}
                className={`text-center text-xs font-medium ${
                  i === TODAY_INDEX ? 'text-primary' : 'text-gray-500'
                }`}
              >
                {i === TODAY_INDEX ? (
                  <span className="inline-flex items-center gap-1.5">
                    {d.split(' ')[0]}
                    <span className="flex h-6 w-6 items-center justify-center rounded-full bg-primary text-[11px] font-semibold text-white">
                      {d.split(' ')[1]}
                    </span>
                  </span>
                ) : (
                  d
                )}
              </span>
            ))}
          </div>

          {/* Time grid */}
          <div
            className="relative grid grid-cols-[52px_repeat(7,1fr)]"
            style={{ height: hours.length * ROW_PX }}
          >
            {/* Hour labels + row lines */}
            {hours.map((h, i) => (
              <span
                key={h}
                className="absolute -translate-y-1/2 text-[11px] text-gray-400"
                style={{ top: i * ROW_PX + ROW_PX / 2 }}
              >
                {String(h).padStart(2, '0')}:00
              </span>
            ))}
            {hours.map((h, i) => (
              <span
                key={`line-${h}`}
                className="absolute left-[52px] right-0 border-t border-gray-50"
                style={{ top: i * ROW_PX + ROW_PX / 2 }}
              />
            ))}

            {/* Now indicator */}
            <span
              className="absolute left-[52px] right-0 z-10 border-t border-danger"
              style={{ top: 2.2 * ROW_PX }}
            >
              <span className="absolute -left-1 -top-[4px] h-2 w-2 rounded-full bg-danger" />
            </span>

            {/* Column separators */}
            {DAYS.map((_, i) => (
              <span
                key={`col-${i}`}
                className="absolute bottom-0 top-0 border-l border-gray-50"
                style={{ left: `calc(52px + (100% - 52px) / 7 * ${i})` }}
              />
            ))}

            {/* Events */}
            {calendarEvents.map((event) => {
              const top = (event.hour - START_HOUR) * ROW_PX + ROW_PX / 2;
              return (
                <button
                  key={event.id}
                  draggable
                  className={`absolute z-20 cursor-grab rounded-lg border px-2 py-1.5 text-left text-[11px] font-medium leading-tight shadow-soft transition hover:z-30 hover:scale-[1.02] hover:shadow-soft-lg active:cursor-grabbing ${eventColor(event)}`}
                  style={{
                    top,
                    left: `calc(52px + (100% - 52px) / 7 * ${event.day} + 3px)`,
                    width: 'calc((100% - 52px) / 7 - 6px)',
                  }}
                  title={event.title}
                >
                  <span className="flex items-center gap-1">
                    <span
                      className={`h-1.5 w-1.5 shrink-0 rounded-full ${
                        event.platform === 'linkedin' ? 'bg-linkedin' : 'bg-instagram'
                      }`}
                    />
                    <span className="font-mono text-[10px] opacity-70">{hourLabel(event.hour)}</span>
                  </span>
                  <span className="mt-0.5 line-clamp-2 block">{event.title}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Legend */}
      <div className="flex flex-wrap items-center justify-center gap-5 border-t border-gray-100 pt-3">
        {legend.map((item) => (
          <span key={item.label} className="flex items-center gap-1.5 text-xs text-gray-500">
            <span className={`h-2 w-2 rounded-full ${item.color}`} />
            {item.label}
          </span>
        ))}
      </div>
      {!compact && (
        <p className="pt-3 text-center text-xs text-gray-400">
          Glissez-déposez une publication pour la reprogrammer.
        </p>
      )}
    </section>
  );
}
