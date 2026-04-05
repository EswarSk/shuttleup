import { NextResponse } from 'next/server';

export async function POST() {
  return NextResponse.json(
    {
      error: {
        code: 'SIGN_UP_DISABLED_IN_TEST_MODE',
        message: 'Test mode is enabled. Use one of the provided test accounts to sign in.',
      },
    },
    { status: 400 }
  );
}
