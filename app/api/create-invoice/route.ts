import { NextRequest, NextResponse } from "next/server";
// import { createOrder } from "@/lib/orders";

interface CartItem {
  productId: string;
  name: string;
  price: number;
  quantity: number;
}

export async function POST(req: NextRequest) {
  try {
    console.log("📋 Creating invoice...");
    
    const { amount, items } = await req.json() as {
      amount: number;
      items?: CartItem[];
    };

    console.log("💳 Invoice request details:", {
      amount,
      itemsCount: items?.length || 0,
      items: items?.map(item => ({
        name: item.name,
        quantity: item.quantity,
        price: item.price,
        total: item.price * item.quantity
      }))
    });

    // Build description from cart items
    let description = "Payment for order";
    if (items && items.length > 0) {
      const itemDescriptions = items
        .map((item) => `${item.quantity}x ${item.name}`)
        .join(", ");
      description = `Order: ${itemDescriptions}`;
    }

    console.log("📝 Invoice description:", description);

    const invoicePayload = {
      external_id: `order-${Date.now()}`,
      amount,
      description,
      success_redirect_url: `${process.env.NEXT_PUBLIC_BASE_URL}/success`,
      failure_redirect_url: `${process.env.NEXT_PUBLIC_BASE_URL}/failed`,
    };

    console.log("🔄 Sending to Xendit API:", JSON.stringify(invoicePayload, null, 2));

    const res = await fetch("https://api.xendit.co/v2/invoices", {
      method: "POST",
      headers: {
        Authorization:
          "Basic " +
          Buffer.from(process.env.XENDIT_SECRET_KEY + ":").toString("base64"),
        "Content-Type": "application/json",
      },
      body: JSON.stringify(invoicePayload),
    });

    const data = await res.json();

    console.log("✅ Xendit API response:", {
      status: res.status,
      invoiceId: data.id,
      invoiceUrl: data.invoice_url,
      externalId: data.external_id,
      amount: data.amount,
      paymentStatus: data.status
    });

    console.log("📦 Full response body:", JSON.stringify(data, null, 2));

    // ❌ DATABASE DISABLED - Static mode only
    // try {
    //   console.log("💾 Saving order to database...");
    //   await createOrder({
    //     external_id: data.external_id,
    //     amount: data.amount,
    //     description: description,
    //     invoice_id: data.id,
    //     invoice_url: data.invoice_url,
    //     status: data.status,
    //     items: items?.map(item => ({
    //       product_id: item.productId,
    //       name: item.name,
    //       price: item.price,
    //       quantity: item.quantity
    //     }))
    //   });
    //   console.log("✅ Order saved to database successfully");
    // } catch (dbError) {
    //   console.error("⚠️ Failed to save order to database:", dbError);
    //   // Don't fail the payment creation if DB save fails
    //   // but log the error for monitoring
    // }

    return NextResponse.json(data);
  } catch (error: any) {
    console.error("❌ Error creating invoice:", error.message);
    console.error("📌 Error details:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}