import { NextResponse } from 'next/server';

import { getSessionSummaries } from '@/lib/data/session-list';

export async function GET() {
  return NextResponse.json({ sessions: getSessionSummaries() });
}
