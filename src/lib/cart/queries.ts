import { PRODUCT_COLUMNS, toProduct } from "@/lib/products/queries";
import { createClient } from "@/lib/supabase/server";
import type { CartItem } from "@/types/cart";

/** Скільки всього одиниць товару в кошику (для хедера). Для гостя чи при помилці — 0. */
export async function getCartCount(): Promise<number> {
  const supabase = await createClient();
  const { data, error } = await supabase.from("cart_items").select("quantity");

  if (error) {
    console.error("getCartCount:", error.message);
    return 0;
  }
  return data.reduce((sum, row) => sum + row.quantity, 0);
}

/**
 * Кошик поточного користувача. null — гість;
 * items: null — кошик не вдалося завантажити.
 */
export async function getCart(): Promise<{ items: CartItem[] | null } | null> {
  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getClaims();
  if (!auth?.claims) return null;

  // Чужі рядки відсіює база (RLS).
  const { data, error } = await supabase
    .from("cart_items")
    .select(`quantity, product:products!inner(${PRODUCT_COLUMNS})`)
    .order("created_at")
    .order("product_id");

  if (error) {
    console.error("getCart:", error.message);
    return { items: null };
  }

  return {
    items: data.map((row) => ({
      quantity: row.quantity,
      // Без згенерованих типів бази клієнт вважає зв'язок масивом, хоча це один товар.
      product: toProduct(row.product as unknown as Parameters<typeof toProduct>[0], supabase),
    })),
  };
}
