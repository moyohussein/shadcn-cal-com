import { NextResponse } from 'next/server';

/**
 * NEXT.JS 14 ROUTE HANDLER
 * Path: /api/booking
 */

export const runtime = 'edge';

const GOOGLE_SCRIPT_URL = process.env.GOOGLE_SCRIPT_URL;

// GET: Fetch busy slots from Google Calendar
export async function GET() {
  if (!GOOGLE_SCRIPT_URL) {
    return NextResponse.json({ error: "Backend URL not configured" }, { status: 500 });
  }

  try {
    const response = await fetch(GOOGLE_SCRIPT_URL, {
      method: 'GET',
      cache: 'no-store', // Ensure we always get the freshest calendar data
    });

    if (!response.ok) throw new Error("Failed to fetch from Google Script");

    const data = await response.json();
    return NextResponse.json(data);
  } catch (error: any) {
    return NextResponse.json({ status: "error", message: error.message }, { status: 500 });
  }
}

// POST: Handle Booking, Rescheduling, and Cancellation
export async function POST(request: Request) {
  if (!GOOGLE_SCRIPT_URL) {
    return NextResponse.json({ error: "Backend URL not configured" }, { status: 500 });
  }

  try {
    const body = await request.json();

    const response = await fetch(GOOGLE_SCRIPT_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(body),
    });

    if (!response.ok) throw new Error("Google Script returned an error");

    const data = await response.json();
    
    // Check if the script itself returned an error (e.g., slot taken)
    if (data.status === "error") {
      return NextResponse.json(data, { status: 400 });
    }

    return NextResponse.json(data);
  } catch (error: any) {
    return NextResponse.json(
      { status: "error", message: "Internal Server Error: " + error.message },
      { status: 500 }
    );
  }
}