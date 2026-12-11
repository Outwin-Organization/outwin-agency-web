import { NextResponse } from "next/server";

export async function GET() {
  return NextResponse.json({
    success: true,
    disabled: true,
    expired_count: 0,
    message: "Automatic booking expiration is disabled. Use manual booking workflow actions instead.",
    timestamp: new Date().toISOString(),
  });
}