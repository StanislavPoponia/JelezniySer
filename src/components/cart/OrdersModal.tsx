"use client";

import { useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { ProductPhoto } from "@/components/shop/ProductPhoto";
import { buttonClassName } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { useRouter } from "@/i18n/navigation";
import { formatPrice } from "@/lib/products/catalog";
import type { Order } from "@/types/order";

// Кнопка «Ваші замовлення» і вікно з усіма замовленнями: товари, кількість, ціни й сума.
export function OrdersModal({ orders }: { orders: Order[] }) {
  const t = useTranslations();
  const locale = useLocale();
  const router = useRouter();
  const [open, setOpen] = useState(false);

  const formatDate = (iso: string) =>
    new Intl.DateTimeFormat(locale === "en" ? "en-GB" : "uk-UA", {
      dateStyle: "long",
      timeStyle: "short",
    }).format(new Date(iso));

  return (
    <>
      <button
        type="button"
        onClick={() => {
          setOpen(true);
          // Підтягуємо свіжі статуси: адмін міг позначити замовлення виконаним, поки сторінка була відкрита.
          router.refresh();
        }}
        aria-haspopup="dialog"
        className={buttonClassName("outline", "h-12! px-6")}
      >
        {t("orders.button")}
      </button>
      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title={t("orders.title")}
        closeLabel={t("common.close")}
        maxWidthClass="max-w-2xl"
      >
        <ul className="flex flex-col gap-6">
          {orders.map((order) => {
            const hasPriced = order.items.some((item) => item.price !== null);
            const hasUnpriced = order.items.some((item) => item.price === null);
            return (
              <li key={order.id} className="flex flex-col gap-3 rounded-lg border border-line p-3 sm:p-4">
                <p className="flex flex-wrap items-center justify-between gap-2 text-sm text-muted">
                  <span>{formatDate(order.createdAt)}</span>
                  {order.status === "completed" && (
                    <span className="rounded-lg border border-success bg-black px-3 py-0.5 font-semibold text-success">
                      {t("orders.completed")}
                    </span>
                  )}
                  {order.status === "cancelled" && (
                    <span className="rounded-lg border border-danger px-3 py-0.5 font-semibold text-danger">
                      {t("orders.cancelled")}
                    </span>
                  )}
                </p>
                <ul className="flex flex-col gap-3">
                  {order.items.map((item) => (
                    <li
                      key={item.id}
                      className="grid grid-cols-[4rem_minmax(0,1fr)] gap-x-3 gap-y-1 sm:grid-cols-[5rem_minmax(0,1fr)_auto] sm:items-center"
                    >
                      <ProductPhoto
                        imageUrl={item.imageUrl}
                        placeholderLabel={t("common.placeholderAlt")}
                        className="self-start sm:self-center"
                      />
                      <div className="flex min-w-0 flex-col gap-1">
                        <span className="whitespace-normal break-words font-semibold">
                          {(locale === "en" && item.nameEn?.trim()) || item.name}
                        </span>
                        <span className="text-xs text-muted">
                          {t("shop.article")}: {item.article}
                        </span>
                        <span className="text-sm text-muted">
                          {item.price === null ? t("cart.noPrice") : formatPrice(item.price, locale)}
                          {" × "}
                          {item.quantity}
                        </span>
                      </div>
                      <span className="col-span-2 text-right font-extrabold sm:col-span-1">
                        {item.price !== null &&
                          formatPrice((Math.round(item.price * 100) * item.quantity) / 100, locale)}
                      </span>
                    </li>
                  ))}
                </ul>
                {hasPriced && (
                  <p className="flex items-baseline justify-between gap-3 border-t border-line pt-3 text-lg font-extrabold">
                    <span>{t("cart.total")}</span>
                    <span>{formatPrice(order.total, locale)}</span>
                  </p>
                )}
                {hasUnpriced && <p className="text-sm text-muted">{t("cart.unpriced")}</p>}
              </li>
            );
          })}
        </ul>
      </Modal>
    </>
  );
}
