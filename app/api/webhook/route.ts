import { NextRequest, NextResponse } from "next/server";
// import { updateOrderStatus } from "@/lib/orders";

export async function POST(req: NextRequest) {
  console.log("🔔 Webhook received");
  
  const callbackToken = req.headers.get("x-callback-token");
  console.log("🔐 Callback Token:", callbackToken);
  console.log("📝 Expected Token:", process.env.XENDIT_WEBHOOK_TOKEN?.substring(0, 10) + "...");

  if (callbackToken !== process.env.XENDIT_WEBHOOK_TOKEN) {
    console.log("❌ Invalid webhook token - REJECTED");
    console.log("   Received:", callbackToken?.substring(0, 20) + "...");
    console.log("   Expected:", process.env.XENDIT_WEBHOOK_TOKEN?.substring(0, 20) + "...");
    return new NextResponse("Forbidden", { status: 403 });
  }

  console.log("✅ Webhook token valid - ACCEPTED");

  const body = await req.json();
  console.log("📦 Webhook body:", JSON.stringify(body, null, 2));

  if (body.status === "PAID") {
    console.log("✅ Payment success:", body.external_id);
    console.log("💰 Amount:", body.amount);
    console.log("📧 Invoice ID:", body.id);
    console.log("📝 Description:", body.description);
    console.log("🔗 Invoice URL:", body.invoice_url);
    console.log("⏰ Paid at:", body.paid_at);

    // ❌ DATABASE DISABLED - Static mode only
    // try {
    //   console.log("💾 Updating order status in database to PAID...");
    //   const updatedOrder = await updateOrderStatus(body.external_id, "PAID");
    //   if (updatedOrder) {
    //     console.log("✅ Order marked as PAID in database");
    //     console.log("📋 Updated order details:", {
    //       id: updatedOrder.id,
    //       external_id: updatedOrder.external_id,
    //       status: updatedOrder.status,
    //       paid_at: updatedOrder.paid_at,
    //       updated_at: updatedOrder.updated_at
    //     });
    //   }
    // } catch (dbError) {
    //   console.error("⚠️ Failed to update order status:", dbError);
    // }
  } else {
    console.log("⚠️ Payment status:", body.status);
    console.log("📊 Payment details:", {
      id: body.id,
      external_id: body.external_id,
      status: body.status,
      amount: body.amount,
    });

    // ❌ DATABASE DISABLED - Static mode only
    // try {
    //   const updatedOrder = await updateOrderStatus(body.external_id, body.status);
    //   console.log("📋 Order status updated to:", updatedOrder?.status);
    // } catch (dbError) {
    //   console.error("⚠️ Failed to update order status:", dbError);
    // }
  }

  console.log("✔️ Webhook processed successfully");
  return NextResponse.json({ received: true });
}