"use server";

import nodemailer from "nodemailer";
import { createClient } from "@/lib/supabase/server";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export type OrderInput = {
  name: string;
  phone: string;
  email: string;
  locale: string;
};

export type OrderResult = { ok: true; emailSent: boolean } | { ok: false };

const TEXT = {
  uk: {
    subject: "Ваше замовлення в обробці — JS Moto",
    greeting: (name: string) => `Вітаємо, ${name}!`,
    body: "Ваше замовлення в обробці, очікуйте. Ми зв’яжемося з вами найближчим часом.",
    items: "Ваше замовлення:",
    bye: "JS Moto",
  },
  en: {
    subject: "Your order is being processed — JS Moto",
    greeting: (name: string) => `Hello, ${name}!`,
    body: "Your order is being processed, please wait. We will contact you shortly.",
    items: "Your order:",
    bye: "JS Moto",
  },
} as const;

/** Лист клієнту. Налаштування пошти беремо зі змінних середовища; без них лист просто не йде. */
async function sendConfirmation(to: string, name: string, locale: string, lines: string[]) {
  const { SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS, SMTP_FROM } = process.env;
  if (!SMTP_HOST || !SMTP_USER || !SMTP_PASS) {
    console.warn("sendConfirmation: SMTP не налаштовано, лист не надіслано");
    return false;
  }
  const text = TEXT[locale === "en" ? "en" : "uk"];
  const transport = nodemailer.createTransport({
    host: SMTP_HOST,
    port: Number(SMTP_PORT ?? 465),
    secure: Number(SMTP_PORT ?? 465) === 465,
    auth: { user: SMTP_USER, pass: SMTP_PASS },
  });
  await transport.sendMail({
    from: SMTP_FROM || SMTP_USER,
    to,
    subject: text.subject,
    text: [text.greeting(name), "", text.body, "", text.items, ...lines, "", text.bye].join("\n"),
  });
  return true;
}

/** Оформлює замовлення з кошика, а потім шле клієнту лист. Збій листа замовлення не скасовує. */
export async function submitOrder(input: OrderInput): Promise<OrderResult> {
  const name = input.name.trim();
  const phone = input.phone.trim();
  const email = input.email.trim();
  if (!name || phone.replace(/\D/g, "").length < 10 || !EMAIL_PATTERN.test(email)) {
    return { ok: false };
  }

  const supabase = await createClient();
  const { data: orderId, error } = await supabase.rpc("place_order", {
    p_name: name,
    p_phone: phone,
    p_email: email,
  });
  if (error || !orderId) {
    console.error("place_order:", error?.message);
    return { ok: false };
  }

  try {
    const { data: items } = await supabase
      .from("order_items")
      .select("name, name_en, quantity")
      .eq("order_id", orderId);
    const lines = (items ?? []).map(
      (item) => `• ${(input.locale === "en" && item.name_en) || item.name} × ${item.quantity}`,
    );
    return { ok: true, emailSent: await sendConfirmation(email, name, input.locale, lines) };
  } catch (reason) {
    console.error("sendConfirmation:", reason);
    return { ok: true, emailSent: false };
  }
}
