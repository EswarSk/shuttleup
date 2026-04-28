'use client';

import { ChevronDown, ChevronUp } from 'lucide-react';
import { useState } from 'react';

import type { SessionParticipantView } from '@/lib/data/session-detail';

const INITIAL_VISIBLE = 8;

const avatarTones = [
  'bg-[#111827]','bg-[#0f766e]','bg-[#7c3aed]','bg-[#db2777]',
  'bg-[#1d4ed8]','bg-[#b45309]','bg-[#0369a1]','bg-[#15803d]',
];

function avatarTone(name: string) {
  let hash = 0;
  for (let i = 0; i < name.length; i++) hash = name.charCodeAt(i) + ((hash << 5) - hash);
  return avatarTones[Math.abs(hash) % avatarTones.length];
}

function initials(name: string) {
  return name.split(' ').map((p) => p[0]).join('').slice(0, 2).toUpperCase();
}

function statusLabel(status: SessionParticipantView['responseStatus'], waitlistPosition?: number | null) {
  switch (status) {
    case 'confirmed':        return { text: 'Going', color: 'text-emerald-600' };
    case 'waitlisted':       return { text: waitlistPosition ? `#${waitlistPosition} on waitlist` : 'Waitlisted', color: 'text-amber-600' };
    case 'promoted_pending': return { text: 'Offer pending', color: 'text-blue-600' };
    case 'cancelled':        return { text: 'Cancelled', color: 'text-slate-400' };
    case 'no_show':          return { text: 'No-show', color: 'text-rose-500' };
    default:                 return { text: status.replace('_', ' '), color: 'text-slate-400' };
  }
}

export function SessionParticipantList({
  title,
  emptyText,
  participants,
  showWaitlistPosition = false,
}: {
  title: string;
  emptyText: string;
  participants: SessionParticipantView[];
  showWaitlistPosition?: boolean;
}) {
  const [expanded, setExpanded] = useState(false);
  const canExpand = participants.length > INITIAL_VISIBLE;
  const visible = expanded ? participants : participants.slice(0, INITIAL_VISIBLE);

  return (
    <div className="overflow-hidden rounded-2xl bg-white border border-slate-100">
      <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
        <h3 className="text-sm font-bold text-slate-950">{title}</h3>
        {participants.length > 0 && (
          <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs font-semibold text-slate-500">
            {participants.length}
          </span>
        )}
      </div>

      {participants.length === 0 ? (
        <div className="px-5 py-4 text-sm text-slate-400">
          {emptyText}
        </div>
      ) : (
        <div className="divide-y divide-slate-50">
          {visible.map((participant) => {
            const label = statusLabel(participant.responseStatus, showWaitlistPosition ? participant.waitlistPosition : null);
            const isMuted = participant.responseStatus === 'cancelled' || participant.responseStatus === 'no_show';
            return (
              <div
                key={participant.id}
                className="flex items-center gap-3 px-5 py-3 transition hover:bg-slate-50"
              >
                <div
                  className={`flex size-8 shrink-0 items-center justify-center rounded-full text-[10px] font-bold text-white ${avatarTone(participant.fullName)}`}
                  style={{ opacity: isMuted ? 0.4 : 1 }}
                >
                  {initials(participant.fullName)}
                </div>

                <div className="min-w-0 flex-1">
                  <p className={`truncate text-sm font-medium ${isMuted ? 'text-slate-400 line-through' : 'text-slate-950'}`}>
                    {participant.fullName}
                  </p>
                </div>

                <span className={`shrink-0 text-xs font-semibold ${label.color}`}>{label.text}</span>
              </div>
            );
          })}

          {canExpand && (
            <button
              type="button"
              onClick={() => setExpanded(!expanded)}
              className="flex w-full items-center justify-center gap-1.5 py-3 text-xs font-semibold text-slate-400 transition hover:text-slate-700"
            >
              {expanded ? (
                <><ChevronUp className="size-3.5" /> Show less</>
              ) : (
                <><ChevronDown className="size-3.5" /> Show {participants.length - INITIAL_VISIBLE} more</>
              )}
            </button>
          )}
        </div>
      )}
    </div>
  );
}
