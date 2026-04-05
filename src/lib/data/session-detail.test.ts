import { expect, test } from 'vitest';

import { seedSessions } from '@/lib/dev/seed-data';

import { getSessionDetail } from './session-detail';

test('session detail returns seeded roster sections', () => {
  const session = getSessionDetail(seedSessions[1]!.id);

  expect(session).not.toBeNull();
  expect(session?.confirmed.length).toBeGreaterThan(0);
  expect((session?.waitlisted.length ?? 0) + (session?.promotionPending.length ?? 0)).toBeGreaterThan(0);
  expect(session?.title).toBeTruthy();
});
