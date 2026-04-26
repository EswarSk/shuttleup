'use client';

import { Bell, X } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useCallback, useEffect, useRef, useState } from 'react';
import { toast } from 'sonner';

type NotificationItem = {
  id: string;
  type: string;
  title: string;
  body: string;
  action_url?: string | null;
  expires_at?: string | null;
  read_at?: string | null;
};

type NotificationBellProps = {
  initialNotifications?: NotificationItem[];
};

export function NotificationBell({ initialNotifications = [] }: NotificationBellProps) {
  const [notifications, setNotifications] = useState<NotificationItem[]>(initialNotifications);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [fetchError, setFetchError] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const router = useRouter();

  const unreadCount = notifications.filter((n) => !n.read_at).length;

  const fetchNotifications = useCallback(async () => {
    setLoading(true);
    setFetchError(false);
    try {
      const res = await fetch('/api/notifications', { cache: 'no-store' });
      if (res.ok) {
        const data = (await res.json()) as { notifications?: NotificationItem[] };
        setNotifications(data.notifications ?? []);
      } else {
        setFetchError(true);
      }
    } catch {
      setFetchError(true);
    } finally {
      setLoading(false);
    }
  }, []);

  // Close on outside click
  useEffect(() => {
    if (!open) return;

    const handleClick = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, [open]);

  const handleOpen = async () => {
    setOpen((prev) => !prev);
    if (!open) {
      await fetchNotifications();
    }
  };

  const markRead = async (id: string) => {
    // Optimistic update
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, read_at: new Date().toISOString() } : n)),
    );

    const res = await fetch(`/api/notifications/${id}/read`, {
      method: 'PATCH',
      headers: { 'content-type': 'application/json' },
    });

    if (!res.ok) {
      toast.error('Could not mark as read.');
    }
  };

  const markAllRead = async () => {
    // Optimistic update
    const now = new Date().toISOString();
    setNotifications((prev) => prev.map((n) => ({ ...n, read_at: n.read_at ?? now })));

    const res = await fetch('/api/notifications/read-all', {
      method: 'PATCH',
      headers: { 'content-type': 'application/json' },
    });

    if (!res.ok) {
      toast.error('Could not mark as read.');
    }
  };

  const handleNotificationTap = async (notification: NotificationItem) => {
    await markRead(notification.id);
    if (notification.action_url) {
      router.push(notification.action_url);
      setOpen(false);
    }
  };

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        type="button"
        onClick={handleOpen}
        className="relative flex size-10 items-center justify-center rounded-full bg-white/80 text-slate-700 shadow-sm ring-1 ring-slate-200/70 transition hover:bg-white hover:text-slate-950"
        aria-label={`Notifications${unreadCount > 0 ? ` (${unreadCount} unread)` : ''}`}
      >
        <Bell className="size-4" />
        {unreadCount > 0 && (
          <span className="absolute -right-0.5 -top-0.5 flex size-4 items-center justify-center rounded-full bg-rose-500 text-[10px] font-bold text-white">
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 top-12 z-50 w-80 overflow-hidden rounded-[1.75rem] bg-white shadow-[0_32px_100px_-40px_rgba(15,23,42,0.45)] ring-1 ring-slate-200/70">
          {/* Header */}
          <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
            <h3 className="text-sm font-semibold text-slate-950">Notifications</h3>
            <div className="flex items-center gap-2">
              {unreadCount > 0 && (
                <button
                  type="button"
                  onClick={markAllRead}
                  className="text-xs font-medium text-emerald-600 transition hover:text-emerald-700"
                >
                  Mark all read
                </button>
              )}
              <Link
                href="/app/notifications"
                className="text-xs font-medium text-slate-500 transition hover:text-slate-700"
                onClick={() => setOpen(false)}
              >
                View all
              </Link>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="flex size-6 items-center justify-center rounded-full text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
              >
                <X className="size-3.5" />
              </button>
            </div>
          </div>

          {/* Body */}
          <div className="max-h-96 overflow-y-auto">
            {loading ? (
              <div className="flex items-center justify-center py-10">
                <div className="size-5 animate-spin rounded-full border-2 border-slate-200 border-t-emerald-500" />
              </div>
            ) : fetchError ? (
              <div className="px-5 py-10 text-center">
                <p className="text-sm text-slate-500">Unable to load notifications. Tap to retry.</p>
                <button
                  type="button"
                  onClick={fetchNotifications}
                  className="mt-3 text-xs font-semibold text-emerald-600 transition hover:text-emerald-700"
                >
                  Retry
                </button>
              </div>
            ) : notifications.length === 0 ? (
              <div className="px-5 py-10 text-center text-sm text-slate-500">
                You&apos;re all caught up!
              </div>
            ) : (
              <ul className="divide-y divide-slate-100">
                {notifications.map((notification) => {
                  const isRead = Boolean(notification.read_at);
                  return (
                    <li key={notification.id}>
                      <button
                        type="button"
                        onClick={() => handleNotificationTap(notification)}
                        className={`w-full px-5 py-4 text-left transition hover:bg-slate-50 ${!isRead ? 'bg-emerald-50/60' : ''}`}
                      >
                        <div className="flex items-start gap-3">
                          {!isRead && (
                            <span className="mt-1.5 size-2 shrink-0 rounded-full bg-emerald-500" />
                          )}
                          <div className={!isRead ? '' : 'pl-5'}>
                            <p className="text-sm font-semibold text-slate-950">{notification.title}</p>
                            <p className="mt-0.5 text-xs leading-5 text-slate-600">{notification.body}</p>
                          </div>
                        </div>
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
