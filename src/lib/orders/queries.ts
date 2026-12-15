import { IMAGES_BUCKET } from "@/lib/products/storage";
import { createClient } from "@/lib/supabase/server";
import type { Order } from "@/types/order";
import type { Product } from "@/types/product";
import { PRODUCT_COLUMNS, toProduct } from "@/lib/products/queries";

/**
 * Замовлення, нові спочатку. За замовчуванням — поточного користувача;
 * all: true — усіх клієнтів (база віддасть їх лише адміну). Для гостя чи при помилці — порожній список.
 */
export async function getOrders({
  all = false,
  statuses = ["active", "completed"],
}: { all?: boolean; statuses?: Order["status"][] } = {}): Promise<Order[]> {
  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getClaims();
  if (!auth?.claims) return [];

  let query = supabase
    .from("orders")
    .select(
      "id, status, created_at, total, customer_name, customer_phone, customer_email, order_items(id, product_id, name, name_en, article, category, category_en, price, quantity, image_path)",
    )
    .order("created_at", { ascending: false });
  // Адмін бачить замовлення за вказаними статусами, клієнт — усі свої, зокрема скасовані.
  query = all ? query.in("status", statuses) : query.eq("user_id", auth.claims.sub);
  const { data, error } = await query;

  if (error) {
    console.error("getOrders:", error.message);
    return [];
  }

  return data.map((order) => ({
    id: order.id,
    status: order.status as Order["status"],
    createdAt: order.created_at,
    total: Number(order.total),
    customer: {
      name: order.customer_name,
      phone: order.customer_phone,
      email: order.customer_email,
    },
    items: order.order_items.map((item) => ({
      id: item.id,
      productId: item.product_id,
      name: item.name,
      nameEn: item.name_en,
      article: item.article,
      category: item.category,
      categoryEn: item.category_en,
      price: item.price === null ? null : Number(item.price),
      quantity: item.quantity,
      imageUrl: item.image_path
        ? supabase.storage.from(IMAGES_BUCKET).getPublicUrl(item.image_path).data.publicUrl
        : null,
    })),
  }));
}

/** Скільки всього замовлень (для хедера адміна). Для інших чи при помилці — 0. */
export async function getOrdersCount(): Promise<number> {
  const supabase = await createClient();
  const { count, error } = await supabase.from("orders").select("id", { count: "exact", head: true })
    .eq("status", "active");
  if (error) {
    console.error("getOrdersCount:", error.message);
    return 0;
  }
  return count ?? 0;
}

/** Актуальні картки товарів із замовлень (з описом). Ключ — id товару; видалені товари тут відсутні. */
export async function getOrderProducts(orders: Order[]): Promise<Record<string, Product>> {
  const ids = [
    ...new Set(orders.flatMap((order) => order.items.map((item) => item.productId)).filter((id) => id !== null)),
  ];
  if (ids.length === 0) return {};

  const supabase = await createClient();
  const { data, error } = await supabase.from("products").select(PRODUCT_COLUMNS).in("id", ids);
  if (error) {
    console.error("getOrderProducts:", error.message);
    return {};
  }
  return Object.fromEntries(
    data.map((row) => [row.id, toProduct(row as unknown as Parameters<typeof toProduct>[0], supabase)]),
  );
}
