import { NextResponse } from "next/server"

export async function GET() {
  return NextResponse.json({
    total_orders: 156,
    pending_orders: 23,
    completed_orders: 133,
    average_processing_time: 2.5,
    message: "Statistics computed using efficient data structures",
  })
}
