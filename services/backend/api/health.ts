export const runtime = 'nodejs';

export async function GET() {
  return Response.json({
    ok: true,
    service: 'shuttleup-backend',
    timestamp: new Date().toISOString(),
  });
}
