import { query } from "./db";

interface Order {
  external_id: string;
  amount: number;
  description: string;
  invoice_id: string;
  invoice_url: string;
  status: string;
  items?: OrderItem[];
}

interface OrderItem {
  product_id: string;
  name: string;
  price: number;
  quantity: number;
}

export async function createOrder(order: Order) {
  const {
    external_id,
    amount,
    description,
    invoice_id,
    invoice_url,
    status,
    items,
  } = order;

  console.log("📝 Creating order in database:", external_id);

  try {
    // Insert order
    const orderResult = await query(
      `INSERT INTO orders (external_id, amount, description, invoice_id, invoice_url, status, created_at)
       VALUES ($1, $2, $3, $4, $5, $6, NOW())
       RETURNING id, external_id, amount, status, created_at`,
      [external_id, amount, description, invoice_id, invoice_url, status]
    );

    const orderId = orderResult.rows[0].id;
    console.log("✅ Order created with ID:", orderId);

    // Insert order items if provided
    if (items && items.length > 0) {
      for (const item of items) {
        await query(
          `INSERT INTO order_items (order_id, product_id, name, price, quantity)
           VALUES ($1, $2, $3, $4, $5)`,
          [orderId, item.product_id, item.name, item.price, item.quantity]
        );
      }
      console.log("✅ Inserted", items.length, "order items");
    }

    return orderResult.rows[0];
  } catch (error) {
    console.error("❌ Error creating order:", error);
    throw error;
  }
}

export async function updateOrderStatus(externalId: string, status: string) {
  console.log("🔄 Updating order status:", { externalId, status });

  try {
    let updateQuery = `UPDATE orders 
                       SET status = $1, updated_at = NOW()`;
    let params: any[] = [status, externalId];

    // Add paid_at timestamp if status is PAID
    if (status === "PAID") {
      updateQuery += `, paid_at = NOW()`;
      console.log("💳 Setting paid_at timestamp");
    }

    updateQuery += ` WHERE external_id = $2
                    RETURNING id, external_id, status, paid_at, updated_at`;

    const result = await query(updateQuery, params);

    if (result.rows.length === 0) {
      console.warn("⚠️ Order not found:", externalId);
      return null;
    }

    console.log("✅ Order status updated:", result.rows[0]);
    return result.rows[0];
  } catch (error) {
    console.error("❌ Error updating order status:", error);
    throw error;
  }
}

export async function getOrderByExternalId(externalId: string) {
  try {
    const result = await query(
      `SELECT o.*, json_agg(json_build_object('id', oi.id, 'product_id', oi.product_id, 'name', oi.name, 'price', oi.price, 'quantity', oi.quantity)) as items
       FROM orders o
       LEFT JOIN order_items oi ON o.id = oi.order_id
       WHERE o.external_id = $1
       GROUP BY o.id`,
      [externalId]
    );

    return result.rows[0] || null;
  } catch (error) {
    console.error("❌ Error fetching order:", error);
    throw error;
  }
}
