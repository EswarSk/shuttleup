'use client';

import { X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';

import { Button } from '@/components/ui/button';

type AddGuestModalProps = {
  sessionId: string;
  open: boolean;
  onClose: () => void;
};

type GuestResult = {
  guest_name: string;
  payment_instructions: string;
};

export function AddGuestModal({ sessionId, open, onClose }: AddGuestModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [guestName, setGuestName] = useState('');
  const [venueAccountName, setVenueAccountName] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<GuestResult | null>(null);

  useEffect(() => {
    if (open) {
      dialogRef.current?.showModal();
    } else {
      dialogRef.current?.close();
      // Reset state on close
      setGuestName('');
      setVenueAccountName('');
      setError(null);
      setResult(null);
    }
  }, [open]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!guestName.trim() || !venueAccountName.trim()) {
      setError('Both fields are required.');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const res = await fetch(`/api/sessions/${sessionId}/guests`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ guest_name: guestName.trim(), guest_venue_account_name: venueAccountName.trim() }),
      });

      if (!res.ok) {
        const data = (await res.json()) as { error?: string };
        setError(data.error ?? 'Failed to add guest.');
        return;
      }

      const data = (await res.json()) as { guest_name?: string; payment_instructions?: string };
      setResult({
        guest_name: data.guest_name ?? guestName,
        payment_instructions: data.payment_instructions ?? 'Please send payment via Zelle.',
      });
    } catch {
      setError('Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <dialog
      ref={dialogRef}
      className="m-auto w-full max-w-sm rounded-[1.75rem] bg-white p-0 shadow-2xl backdrop:bg-slate-950/60"
      onClose={onClose}
    >
      <div className="flex items-center justify-between border-b border-slate-100 px-6 py-5">
        <h2 className="text-lg font-semibold text-slate-950">Add Guest</h2>
        <button
          type="button"
          onClick={onClose}
          className="flex size-8 items-center justify-center rounded-full text-slate-500 transition hover:bg-slate-100 hover:text-slate-900"
        >
          <X className="size-4" />
        </button>
      </div>

      {result ? (
        <div className="space-y-4 p-6">
          <div className="rounded-[1.25rem] bg-emerald-50 p-4 ring-1 ring-emerald-100">
            <p className="text-sm font-semibold text-emerald-900">{result.guest_name} added!</p>
            <p className="mt-2 text-sm leading-6 text-emerald-800">{result.payment_instructions}</p>
          </div>
          <Button onClick={onClose} variant="secondary" className="w-full">
            Done
          </Button>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4 p-6">
          {error && (
            <div className="rounded-[1.25rem] bg-rose-50 px-4 py-3 text-sm text-rose-700 ring-1 ring-rose-100">
              {error}
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-slate-700" htmlFor="guestName">
              Guest name <span className="text-rose-500">*</span>
            </label>
            <input
              id="guestName"
              value={guestName}
              onChange={(e) => setGuestName(e.target.value)}
              placeholder="e.g. Alex Johnson"
              required
              className="mt-2 h-12 w-full rounded-full bg-slate-50 px-4 text-sm ring-1 ring-slate-200 outline-none focus:ring-emerald-300"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700" htmlFor="guestVenueAccountName">
              Venue account name <span className="text-rose-500">*</span>
            </label>
            <input
              id="guestVenueAccountName"
              value={venueAccountName}
              onChange={(e) => setVenueAccountName(e.target.value)}
              placeholder="e.g. Alex Johnson (CourtReserve)"
              required
              className="mt-2 h-12 w-full rounded-full bg-slate-50 px-4 text-sm ring-1 ring-slate-200 outline-none focus:ring-emerald-300"
            />
            <p className="mt-1.5 px-1 text-xs text-slate-500">As it appears in CourtReserve / Synergy</p>
          </div>

          <div className="grid grid-cols-2 gap-3 pt-1">
            <Button type="button" variant="outline" onClick={onClose} className="w-full">
              Cancel
            </Button>
            <Button type="submit" variant="secondary" disabled={loading} className="w-full">
              {loading ? 'Adding…' : 'Add Guest'}
            </Button>
          </div>
        </form>
      )}
    </dialog>
  );
}
