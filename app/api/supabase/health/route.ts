import { NextResponse } from "next/server";
import { getSupabaseConfig } from "@/lib/supabase";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const { url, publishableKey } = getSupabaseConfig();
    const res = await fetch(`${url}/auth/v1/settings`, {
      headers: {
        apikey: publishableKey,
      },
      cache: "no-store",
    });

    if (!res.ok) {
      const body = await res.text();
      return NextResponse.json(
        {
          connected: false,
          url,
          status: res.status,
          error: body || "Supabase responded with an error",
        },
        { status: 502 }
      );
    }

    return NextResponse.json({
      connected: true,
      url,
      status: res.status,
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Unknown error";
    return NextResponse.json(
      {
        connected: false,
        error: message,
      },
      { status: 500 }
    );
  }
}
