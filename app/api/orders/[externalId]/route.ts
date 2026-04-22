import { NextRequest, NextResponse } from "next/server";
import { getOrderByExternalId } from "@/lib/orders";

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ externalId: string }> }
) {
  try {
    const { externalId } = await params;
    console.log("🔍 Fetching order:", externalId);

    const order = await getOrderByExternalId(externalId);

    if (!order) {
      console.warn("❌ Order not found:", externalId);
      return NextResponse.json(
        { error: "Order not found" },
        { status: 404 }
      );
    }

    console.log("✅ Order found:", {
      id: order.id,
      external_id: order.external_id,
      status: order.status,
      amount: order.amount,
      paid_at: order.paid_at,
    });

    return NextResponse.json(order);
  } catch (error) {
    console.error("❌ Error fetching order:", error);
    return NextResponse.json(
      { error: "Failed to fetch order" },
      { status: 500 }
    );
  }
}
