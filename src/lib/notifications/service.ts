import { and, eq, isNull } from 'drizzle-orm';

import { db } from '@/db/client';
import { notifications } from '@/db/schema';
import { createId } from '@/lib/id';

export type NotificationType = 'slot_offer' | 'offer_expired' | 'payment_request' | 'payment_confirmed' | 'slot_confirmed';

export interface Notification {
  id: string;
  userId: string;
  type: NotificationType;
  title: string;
  body: string;
  actionUrl: string | null;
  expiresAt: number | null;
  readAt: number | null;
  createdAt: number;
}

export interface CreateNotificationPayload {
  type: NotificationType;
  title: string;
  body: string;
  action_url?: string;
  expires_at?: number;
}

export async function createNotification(userId: string, payload: CreateNotificationPayload): Promise<void> {
  await db.insert(notifications).values({
    id: createId(),
    userId,
    type: payload.type,
    title: payload.title,
    body: payload.body,
    actionUrl: payload.action_url ?? null,
    expiresAt: payload.expires_at ?? null,
    readAt: null,
  });
}

export async function getNotifications(userId: string): Promise<Notification[]> {
  const rows = await db
    .select()
    .from(notifications)
    .where(and(eq(notifications.userId, userId), isNull(notifications.readAt)))
    .orderBy(notifications.createdAt);

  return rows.map((row) => ({
    id: row.id,
    userId: row.userId,
    type: row.type as NotificationType,
    title: row.title,
    body: row.body,
    actionUrl: row.actionUrl,
    expiresAt: row.expiresAt,
    readAt: row.readAt,
    createdAt: row.createdAt,
  }));
}

export async function markRead(notificationId: string): Promise<void> {
  await db
    .update(notifications)
    .set({ readAt: Math.floor(Date.now() / 1000) })
    .where(eq(notifications.id, notificationId));
}
