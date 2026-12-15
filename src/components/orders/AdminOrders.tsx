"use client";

import { useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { FormMessage } from "@/components/auth/FormMessage";
import { ProductPhoto } from "@/components/shop/ProductPhoto";
import { Button } from "@/components/ui/Button";
import { TrashIcon } from "@/components/ui/icons";
import { useRouter } from "@/i18n/navigation";
import { completeOrder, deleteOrder } from "@/lib/orders/mutations";
import { formatPrice } from "@/lib/products/catalog";
import type { Order, OrderItem } from "@/types/order";
import type { Product } from "@/types/product";
import { OrderProductModal } from "./OrderProductModal";

type AdminOrdersProps = {
  orders: Order[];
  /** Актуальні товари магазину за id (з описом). */
  products: Record<string, Product>;
};

/** Товар, якого вже немає в магазині, показуємо з копії, збереженої в замовленні. */
function snapshotProduct(item: OrderItem): Product {
  return {
    id: item.id,
    name: item.name,
    article: item.article,
    category: item.category ?? "",
    price: item.price,
    stock: 0,
    nameEn: item.nameEn,
    categoryEn: item.categoryEn,
    description: null,
    imagePath: null,
    imageUrl: item.imageUrl,
  };
}

// Усі замовлення для адміна: клік по товару відкриває його картку, кошик видаляє замовлення.
export function AdminOrders({ orders, products }: AdminOrdersProps) {
  const t = useTranslations();
  const locale = useLocale();
  const router = useRouter();
  const [opened, setOpened] = useState<Product | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [failed, setFailed] = useState(false);

  const dateFormat = new Intl.DateTimeFormat(locale === "en" ? "en-GB" : "uk-UA", {
    dateStyle: "long",
    timeStyle: "short",
  });
  const missing = t("orders.notProvided");

  const complete = async (order: Order) => {
    setDeletingId(order.id);
    setFailed(false);
    try {
      await completeOrder(order.id);
    } catch (error) {
      console.error(error);
      setFailed(true);
    }
    setDeletingId(null);
    router.refresh();
  };

  const remove = async (order: Order) => {
    if (!window.confirm(t("orders.deleteConfirm", { name: order.customer.name ?? missing }))) return;
    setDeletingId(order.id);
    setFailed(false);
    try {
      await deleteOrder(order.id);
    } catch (error) {
      console.error(error);
      setFailed(true);
    }
    setDeletingId(null);
    router.refresh();
  };

  return (
    <>
      {failed && (
        <div className="mx-auto mb-4 max-w-3xl">
          <FormMessage tone="error">{t("orders.deleteError")}</FormMessage>
        </div>
      )}
      <ul className="mx-auto flex max-w-3xl flex-col gap-5">
        {orders.map((order) => {
          const hasPriced = order.items.some((item) => item.price !== null);
          return (
            <li key={order.id} className="flex flex-col gap-4 rounded-lg border border-line bg-surface p-4 sm:p-5">
              <div className="flex items-start justify-between gap-3">
                <div className="flex min-w-0 flex-col gap-1 text-sm">
                  <p className="text-muted">{dateFormat.format(new Date(order.createdAt))}</p>
                  <p>
                    <span className="text-muted">{t("orders.customer")}: </span>
                    <span className="font-semibold">{order.customer.name ?? missing}</span>
                  </p>
                  <p>
                    <span className="text-muted">{t("orders.phone")}: </span>
                    {order.customer.phone ? (
                      <a href={`tel:${order.customer.phone}`} className="font-semibold underline">
                        {order.customer.phone}
                      </a>
                    ) : (
                      missing
                    )}
                  </p>
                  <p className="break-all">
                    <span className="text-muted">{t("orders.email")}: </span>
                    {order.customer.email ? (
                      <a href={`mailto:${order.customer.email}`} className="font-semibold underline">
                        {order.customer.email}
                      </a>
                    ) : (
                      missing
                    )}
                  </p>
                </div>
                {order.status === "completed" && (
                  <span className="rounded-lg border border-success bg-black px-3 py-0.5 text-sm font-semibold text-success">
                    {t("orders.completed")}
                  </span>
                )}
                {order.status === "active" && (
                <button
                  type="button"
                  onClick={() => void remove(order)}
                  disabled={deletingId === order.id}
                  aria-label={t("orders.delete")}
                  title={t("orders.delete")}
                  className="flex h-10 w-10 flex-none items-center justify-center rounded-full text-muted transition-colors hover:bg-white/10 hover:text-foreground disabled:opacity-40"
                >
                  <TrashIcon />
                </button>
                )}
              </div>

              <ul className="flex flex-col gap-3 border-t border-line pt-4">
                {order.items.map((item) => (
                  <li
                    key={item.id}
                    className="relative grid grid-cols-[4rem_minmax(0,1fr)] gap-x-3 gap-y-1 rounded-md transition-colors hover:bg-white/5 sm:grid-cols-[5rem_minmax(0,1fr)_auto] sm:items-center"
                  >
                    <ProductPhoto
                      imageUrl={item.imageUrl}
                      placeholderLabel={t("common.placeholderAlt")}
                      className="self-start sm:self-center"
                    />
                    <div className="flex min-w-0 flex-col gap-1">
                      {/* after:inset-0 розтягує кнопку на весь рядок товару. */}
                      <button
                        type="button"
                        onClick={() =>
                          setOpened((item.productId && products[item.productId]) || snapshotProduct(item))
                        }
                        aria-haspopup="dialog"
                        className="cursor-pointer whitespace-normal! break-words text-left font-semibold after:absolute after:inset-0 after:rounded-md"
                      >
                        {(locale === "en" && item.nameEn?.trim()) || item.name}
                      </button>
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

              {order.status === "active" && (
                <Button
                  type="button"
                  variant="solid"
                  onClick={() => void complete(order)}
                  disabled={deletingId === order.id}
                  className="-mt-1 h-9 self-start px-4"
                >
                  {t("orders.complete")}
                </Button>
              )}
            </li>
          );
        })}
      </ul>

      <OrderProductModal product={opened} onClose={() => setOpened(null)} />
    </>
  );
}
