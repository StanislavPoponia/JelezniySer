import { createClient } from "@/lib/supabase/client";

// Зміна кошика з браузера. База (RLS) дає змінювати лише власний кошик.

/**
 * Додає одну одиницю товару. "guest" — сесії немає, треба увійти;
 * "limit" — у кошику вже все, що є в наявності.
 */
export async function addToCart(productId: string): Promise<"added" | "guest" | "limit"> {
  const supabase = createClient();
  const { data: auth } = await supabase.auth.getSession();
  if (!auth.session) return "guest";

  const { error } = await supabase.rpc("add_to_cart", { p_product_id: productId });
  // Ліміт перевіряє база (тригер check_cart_stock).
  if (error?.message === "out_of_stock") return "limit";
  if (error) throw error;
  return "added";
}

export async function setCartQuantity(productId: string, quantity: number) {
  const { data, error } = await createClient()
    .from("cart_items")
    .update({ quantity })
    .eq("product_id", productId)
    .select("product_id");

  if (error || !data?.length) throw error ?? new Error("Кількість не змінено");
}

export async function removeFromCart(productId: string) {
  const { error } = await createClient().from("cart_items").delete().eq("product_id", productId);
  if (error) throw error;
}

/** Прибирає всі товари з власного кошика. */
export async function clearCart() {
  // Видалення без умови клієнт не дозволяє; чужі рядки відсіює RLS.
  const { error } = await createClient().from("cart_items").delete().gt("quantity", 0);
  if (error) throw error;
}
