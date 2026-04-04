import { expect, test } from 'vitest';

import { getSessionSummaries } from './session-list';

test('session summaries return seeded sessions with roster counts', () => {
  const sessions = getSessionSummaries();

  expect(sessions.length).toBeGreaterThanOrEqual(2);
  expect(sessions[0]).toMatchObject({
    id: expect.any(String),
    title: expect.any(String),
    confirmedCount: expect.any(Number),
    waitlistCount: expect.any(Number),
  });
});
