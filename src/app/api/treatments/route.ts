import { NextResponse } from 'next/server';
import { treatments } from '@/server/store';
import { simulate } from '@/server/mock';

export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
  return (await simulate(request)) ?? NextResponse.json(treatments);
}
