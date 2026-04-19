import { NextResponse } from 'next/server';

export const runtime = 'edge';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const date = searchParams.get('date'); // e.g., 2026-07-13

  const SCRIPT_URL = process.env.GOOGLE_SCRIPT_URL;

  if (!SCRIPT_URL) {
    return NextResponse.json({ error: "Missing GOOGLE_SCRIPT_URL" }, { status: 500 });
  }

  // Construct URL with date parameter so Apps Script knows where to look
  const targetUrl = date ? `${SCRIPT_URL}?date=${date}` : SCRIPT_URL;

  try {
    const response = await fetch(targetUrl, {
      method: 'GET',
      cache: 'no-store'
    });

    const data = await response.json();
    
    if (data.status === "success") {
      return NextResponse.json(data.busySlots);
    }
    return NextResponse.json([]);
  } catch (error) {
    return NextResponse.json({ error: "Connection failed" }, { status: 500 });
  }
}