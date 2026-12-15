"use client";

import { useState, useTransition } from "react";
import { useLocale, useTranslations } from "next-intl";
import { FormMessage } from "@/components/auth/FormMessage";
import { ProductModal } from "@/components/shop/ProductModal";
import { ProductPhoto } from "@/components/shop/ProductPhoto";
import { Button, buttonClassName } from "@/components/ui/Button";
import { TrashIcon } from "@/components/ui/icons";
import { Modal } from "@/components/ui/Modal";
import { useRouter } from "@/i18n/navigation";
import { clearCart, removeFromCart, setCartQuantity } from "@/lib/cart/mutations";
import { formatPrice, productName } from "@/lib/products/catalog";
import type { CartItem } from "@/types/cart";
import { OrderForm } from "./OrderForm";

const stepButtonClass =
  "flex h-10 w-10 items-center justify-center text-xl transition-colors hover:bg-white/10 disabled:pointer-events-none disabled:opacity-30";

// Товари в кошику: зміна кількості, видалення та підсумок.
export function CartList({
  items,
  onOrdered,
  defaultName,
  defaultEmail,
}: {
  items: CartItem[];
  defaultName: string;
  defaultEmail: string;
  /** Викликається після оформлення замовлення (відкрити вікно контактів). */
  onOrdered: () => void;
}) {
  const t = useTranslations();
  const locale = useLocale();
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [failed, setFailed] = useState(false);
  // Відкритий товар: зберігаємо id, щоб вікно показувало свіжі дані.
  const [openedId, setOpenedId] = useState<string | null>(null);
  const opened = items.find((item) => item.product.id === openedId);

  const change = (action: () => Promise<void>) => {
    setFailed(false);
    startTransition(async () => {
      try {
        await action();
      } catch (error) {
        console.error(error);
        setFailed(true);
      }
      // Оновлюємо й після помилки: товар могли прибрати в іншій вкладці.
      router.refresh();
    });
  };

  const [ordering, setOrdering] = useState(false);

  // Рахуємо в копійках, щоб не накопичувалась похибка дробових чисел.
  const total =
    items.reduce(
      (sum, { product, quantity }) => sum + Math.round((product.price ?? 0) * 100) * quantity,
      0,
    ) / 100;
  const hasPriced = items.some(({ product }) => product.price !== null);
  const hasUnpriced = items.some(({ product }) => product.price === null);

  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-5">
      {failed && <FormMessage tone="error">{t("cart.updateError")}</FormMessage>}

      <ul className="flex flex-col gap-3">
        {items.map(({ product, quantity }) => {
          const name = productName(product, locale);
          return (
            <li
              key={product.id}
              className="relative grid grid-cols-[4.5rem_minmax(0,1fr)] gap-x-3 gap-y-2 rounded-lg border border-line bg-surface p-3 transition-colors hover:border-foreground sm:grid-cols-[6rem_minmax(0,1fr)_auto] sm:items-center"
            >
              <ProductPhoto
                imageUrl={product.imageUrl}
                placeholderLabel={t("common.placeholderAlt")}
                className="self-start sm:self-center"
              />
              <div className="flex min-w-0 flex-col gap-1">
                {/* after:inset-0 розтягує кнопку на всю картку; керування лежить вище (z-10). */}
                <button
                  type="button"
                  onClick={() => setOpenedId(product.id)}
                  aria-haspopup="dialog"
                  className="cursor-pointer whitespace-normal! break-words text-left font-semibold after:absolute after:inset-0 after:rounded-lg"
                >
                  {name}
                </button>
                <span className="text-xs text-muted">
                  {t("shop.article")}: {product.article}
                </span>
                <span className="text-sm text-muted">
                  {product.price === null ? t("cart.noPrice") : formatPrice(product.price, locale)}
                </span>
                {/* Пояснюємо, чому «+» вимкнений або кількість треба зменшити. */}
                {quantity >= product.stock && (
                  <span className={`text-sm ${quantity > product.stock ? "text-danger" : "text-muted"}`}>
                    {product.stock === 0
                      ? t("cart.soldOut")
                      : t("cart.available", { count: product.stock })}
                  </span>
                )}
              </div>

              <div className="col-span-2 flex items-center justify-between gap-3 max-[359px]:gap-1.5 sm:col-span-1 sm:justify-end">
                <div className="relative z-10 flex items-center rounded-md border border-line-strong">
                  <button
                    type="button"
                    onClick={() => change(() => setCartQuantity(product.id, quantity - 1))}
                    disabled={pending || quantity <= 1}
                    aria-label={`${t("cart.decrease")}: ${name}`}
                    className={stepButtonClass}
                  >
                    −
                  </button>
                  <span className="min-w-8 text-center font-semibold">{quantity}</span>
                  <button
                    type="button"
                    onClick={() => change(() => setCartQuantity(product.id, quantity + 1))}
                    disabled={pending || quantity >= product.stock}
                    aria-label={`${t("cart.increase")}: ${name}`}
                    className={stepButtonClass}
                  >
                    +
                  </button>
                </div>
                <span className="min-w-24 text-right font-extrabold max-[359px]:min-w-0">
                  {product.price !== null &&
                    formatPrice((Math.round(product.price * 100) * quantity) / 100, locale)}
                </span>
                <button
                  type="button"
                  onClick={() => change(() => removeFromCart(product.id))}
                  disabled={pending}
                  aria-label={`${t("cart.remove")}: ${name}`}
                  title={t("cart.remove")}
                  className="relative z-10 flex h-10 w-10 flex-none items-center justify-center rounded-full text-muted transition-colors hover:bg-white/10 hover:text-foreground disabled:opacity-40"
                >
                  <TrashIcon />
                </button>
              </div>
            </li>
          );
        })}
      </ul>

      {hasPriced && (
        <div className="flex flex-col gap-3 border-t border-line pt-5">
          <p className="flex items-baseline justify-between gap-3 text-xl font-extrabold">
            <span>{t("cart.total")}</span>
            <span>{formatPrice(total, locale)}</span>
          </p>
          {hasUnpriced && <p className="text-sm text-muted">{t("cart.unpriced")}</p>}
        </div>
      )}

      {/* Під картками: зліва «Замовити» (відкриває вікно контактів), справа очищення. */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Button
          type="button"
          variant="solid"
          onClick={() => setOrdering(true)}
          aria-haspopup="dialog"
          className="h-12! px-7"
        >
          {t("cart.order")}
        </Button>
        <button
          type="button"
          onClick={() => {
            if (window.confirm(t("cart.clearConfirm"))) change(clearCart);
          }}
          disabled={pending}
          aria-label={t("cart.clear")}
          // ml-auto: кнопка лишається справа, навіть якщо перейде на новий рядок.
          className={buttonClassName("outline", "ml-auto")}
        >
          <TrashIcon />
          {/* На дуже вузькому екрані — коротший напис, щоб кнопка помістилась. */}
          <span className="max-[359px]:hidden">{t("cart.clear")}</span>
          <span className="min-[360px]:hidden">{t("cart.clearShort")}</span>
        </button>
      </div>

      <Modal
        open={ordering}
        onClose={() => setOrdering(false)}
        title={t("cart.form.heading")}
        closeLabel={t("common.close")}
        maxWidthClass="max-w-xl"
      >
        {/* Форма живе лише поки вікно відкрите, тож поля щоразу чисті. */}
        {ordering && (
          <OrderForm
            defaultName={defaultName}
            defaultEmail={defaultEmail}
            onDone={() => {
              setOrdering(false);
              onOrdered();
              router.refresh();
            }}
          />
        )}
      </Modal>

      <ProductModal
        product={opened?.product ?? null}
        cartQuantity={opened?.quantity ?? 0}
        onClose={() => setOpenedId(null)}
      />
    </div>
  );
}
