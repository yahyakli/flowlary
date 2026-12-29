import { NextResponse } from 'next/server';

/** Recurring entries require a user action; scheduled posting is disabled. */
export async function GET() {
  return NextResponse.json(
    { error: 'Automatic recurring processing is disabled. Record each transaction manually.' },
    { status: 410 }
  );
}
