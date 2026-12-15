import { createClient } from "@/lib/supabase/client";

/**
 * Скасовує замовлення: товари повертаються в наявність, замовлення видаляється.
 * Робить функція в базі за один крок; вона ж перевіряє, що викликає адмін.
 */
export async function deleteOrder(orderId: string) {
  const { error } = await createClient().rpc("cancel_order", { p_order_id: orderId });
  if (error) throw error;
}

/** Позначає замовлення виконаним (клієнт побачить це в «Ваші замовлення»). Лише для адміна. */
export async function completeOrder(orderId: string) {
  const { error } = await createClient().rpc("complete_order", { p_order_id: orderId });
  if (error) throw error;
}
