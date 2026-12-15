"use client";

import { useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { FormMessage } from "@/components/auth/FormMessage";
import { ContactList } from "@/components/contacts/ContactList";
import { buttonClassName } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { PhotoViewer } from "@/components/ui/PhotoViewer";
import { formatPrice, productCategory, productName } from "@/lib/products/catalog";
import type { Product } from "@/types/product";
import { AddToCartButton } from "./AddToCartButton";
import { ProductPhoto } from "./ProductPhoto";

type ProductModalProps = {
  /** Відкритий товар; null — вікно закрите. */
  product: Product | null;
  /** Скільки цього товару в кошику; null — користувач не увійшов. */
  cartQuantity: number | null;
  onClose: () => void;
};

// Вікно товару (магазин і кошик): фото з наближенням, опис, запит і додавання в кошик.
export function ProductModal({ product, cartQuantity, onClose }: ProductModalProps) {
  const t = useTranslations();
  const locale = useLocale();
  // Контакти, відкриті з вікна товару: після їх закриття картка повертається.
  const [asking, setAsking] = useState(false);
  const [zoomed, setZoomed] = useState(false);
  const [cartError, setCartError] = useState(false);

  const close = () => {
    setCartError(false);
    onClose();
  };

  return (
    <>
      <Modal
        open={product !== null && !asking}
        onClose={close}
        title={product ? productName(product, locale) : ""}
        closeLabel={t("common.close")}
        maxWidthClass="max-w-3xl"
      >
        {product && (
          <div className="grid gap-5 md:grid-cols-2">
            <button
              type="button"
              onClick={() => setZoomed(true)}
              aria-label={t("shop.zoomPhoto")}
              aria-haspopup="dialog"
              className="mx-auto block w-full max-w-sm cursor-zoom-in self-start rounded-md"
            >
              <ProductPhoto
                imageUrl={product.imageUrl}
                placeholderLabel={t("common.placeholderAlt")}
              />
            </button>
            <div className="flex min-w-0 flex-col gap-3">
              <p className="text-muted">
                {t("shop.article")}: {product.article}
              </p>
              <p className="font-semibold">{productCategory(product, locale)}</p>
              {product.price !== null && (
                <p className="text-2xl font-extrabold">{formatPrice(product.price, locale)}</p>
              )}
              {product.description && (
                // Зберігаємо абзаци, які ввів адмін.
                <p className="whitespace-pre-line break-words text-muted">{product.description}</p>
              )}
              {/* Кнопки внизу, по центру колонки з текстом: запит і праворуч кошик. */}
              <div className="mt-auto flex items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={() => setAsking(true)}
                  // На вузькому екрані текст переноситься, щоб кошик лишався поруч.
                  className={buttonClassName(
                    "solid",
                    "h-auto! min-h-12 min-w-0 whitespace-normal! px-6 py-2 text-center leading-tight max-sm:px-3",
                  )}
                >
                  {product.price === null && product.stock > 0 ? t("shop.ask") : t("shop.askAvailability")}
                </button>
                {/* Немає в наявності: кошика нема, лишається лише запит. */}
                {product.stock > 0 && (
                  <AddToCartButton
                    size="large"
                    productId={product.id}
                    productName={productName(product, locale)}
                    quantity={cartQuantity}
                    stock={product.stock}
                    onError={setCartError}
                  />
                )}
              </div>
              {/* Вікно перекриває сторінку, тому помилку показуємо в ньому. */}
              {cartError && <FormMessage tone="error">{t("cart.addError")}</FormMessage>}
            </div>
          </div>
        )}
      </Modal>

      {product && zoomed && (
        <PhotoViewer
          imageUrl={product.imageUrl}
          alt={productName(product, locale)}
          placeholderLabel={t("common.placeholderAlt")}
          closeLabel={t("common.close")}
          onClose={() => setZoomed(false)}
        />
      )}

      <Modal
        open={asking}
        onClose={() => setAsking(false)}
        title={t("contacts.title")}
        closeLabel={t("common.close")}
        maxWidthClass="max-w-xl"
      >
        <ContactList />
      </Modal>
    </>
  );
}
