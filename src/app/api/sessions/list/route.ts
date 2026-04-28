import { NextResponse } from 'next/server';

import { getSessionSummaries } from '@/lib/data/session-list';
import { initializeLocalAppState } from '@/lib/dev/local-app-store';

export async function GET() {
  initializeLocalAppState();
  return NextResponse.json({ sessions: getSessionSummaries() });
}
