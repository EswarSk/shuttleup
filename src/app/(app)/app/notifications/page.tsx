import { redirect } from 'next/navigation';

import { AppShell } from '@/components/app-shell/app-shell';
import { internalApiFetch } from '@/lib/api/client';
import type { NotificationItem } from '@/lib/api/types';
import { requireCurrentUser } from '@/lib/auth/session';

async function markAllReadAction() {
  'use server';
  await internalApiFetch('/api/notifications/read-all', {
    method: 'PATCH',
  });
  // revalidatePath is handled on redirect
}

export default async function NotificationsPage() {
  const user = await requireCurrentUser();

  if (!user) {
    redirect('/auth/sign-in');
  }

  const res = await internalApiFetch('/api/notifications');
  const data = res.ok ? ((await res.json()) as { notifications?: NotificationItem[] }) : { notifications: [] };
  const notifications = data.notifications ?? [];

  const unreadCount = notifications.filter((n) => !n.read_at).length;

  return (
    <AppShell title="Notifications" subtitle="Stay on top of your session updates.">
      <section className="space-y-5">
        {unreadCount > 0 && (
          <div className="flex justify-end">
            <form action={markAllReadAction}>
              <button
                type="submit"
                className="text-sm font-medium text-emerald-600 transition hover:text-emerald-700"
              >
                Mark all read
              </button>
            </form>
          </div>
        )}

        <section className="rounded-[2.25rem] bg-white/84 ring-1 ring-slate-200/70 shadow-[0_20px_60px_-36px_rgba(15,23,42,0.22)] overflow-hidden">
          {notifications.length === 0 ? (
            <div className="px-5 py-12 text-center text-sm text-slate-500">
              You&apos;re all caught up! No new notifications.
            </div>
          ) : (
            <ul className="divide-y divide-slate-100">
              {notifications.map((notification) => {
                const isRead = Boolean(notification.read_at);
                return (
                  <li
                    key={notification.id}
                    className={`px-5 py-4 ${!isRead ? 'bg-emerald-50/60' : ''}`}
                  >
                    <div className="flex items-start gap-3">
                      {!isRead && (
                        <span className="mt-1.5 size-2 shrink-0 rounded-full bg-emerald-500" />
                      )}
                      <div className={!isRead ? '' : 'pl-5'}>
                        <p className="text-sm font-semibold text-slate-950">{notification.title}</p>
                        <p className="mt-0.5 text-xs leading-5 text-slate-600">{notification.body}</p>
                        {notification.action_url && (
                          <a
                            href={notification.action_url}
                            className="mt-1 text-xs font-medium text-emerald-600 hover:text-emerald-700"
                          >
                            View details
                          </a>
                        )}
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      </section>
    </AppShell>
  );
}
