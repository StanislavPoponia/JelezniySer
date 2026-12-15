"use client";

import { useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { ProductPhoto } from "@/components/shop/ProductPhoto";
import { Modal } from "@/components/ui/Modal";
import { PhotoViewer } from "@/components/ui/PhotoViewer";
import { formatPrice, productCategory, productName } from "@/lib/products/catalog";
import type { Product } from "@/types/product";

type OrderProductModalProps = {
  /** Відкритий товар; null — вікно закрите. */
  product: Product | null;
  onClose: () => void;
};

// Картка товару лише для перегляду (адмін у замовленнях): без кошика й жодних кнопок дій.
export function OrderProductModal({ product, onClose }: OrderProductModalProps) {
  const t = useTranslations();
  const locale = useLocale();
  const [zoomed, setZoomed] = useState(false);

  return (
    <>
      <Modal
        open={product !== null}
        onClose={onClose}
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
              <ProductPhoto imageUrl={product.imageUrl} placeholderLabel={t("common.placeholderAlt")} />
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
                <p className="whitespace-pre-line break-words text-muted">{product.description}</p>
              )}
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
    </>
  );
}
