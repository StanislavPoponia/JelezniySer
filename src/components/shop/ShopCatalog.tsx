"use client";

import { useMemo, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { FormMessage } from "@/components/auth/FormMessage";
import { ContactsModal } from "@/components/contacts/ContactsModal";
import { buttonClassName } from "@/components/ui/Button";
import { PlusIcon } from "@/components/ui/icons";
import { Modal } from "@/components/ui/Modal";
import { SearchInput } from "@/components/ui/SearchInput";
import {
  filterProducts,
  formatPrice,
  listCategories,
  productName,
} from "@/lib/products/catalog";
import type { Product } from "@/types/product";
import { AddToCartButton } from "./AddToCartButton";
import { ProductAdmin } from "./admin/ProductAdmin";
import { CategoryFilter } from "./CategoryFilter";
import { ProductCard } from "./ProductCard";
import { ProductModal } from "./ProductModal";
import { ShopMessage } from "./ShopMessage";

type ShopCatalogProps = {
  products: Product[];
  /** Адміну показуємо кнопку «Додати» з вікном керування товарами. */
  isAdmin: boolean;
  /** Кількість кожного товару в кошику; null — користувач не увійшов. */
  cartQuantities: Record<string, number> | null;
};

// Каталог із миттєвим пошуком, фільтром категорій і вікном товару.
export function ShopCatalog({ products, isAdmin, cartQuantities }: ShopCatalogProps) {
  const t = useTranslations();
  const locale = useLocale();
  const [query, setQuery] = useState("");
  const [checkedCategories, setSelectedCategories] = useState<string[]>([]);
  const [adminOpen, setAdminOpen] = useState(false);
  const [adminListOpen, setAdminListOpen] = useState(false);
  const [selected, setSelected] = useState<Product | null>(null);
  const [cartError, setCartError] = useState(false);

  const categories = useMemo(() => listCategories(products, locale), [products, locale]);
  // Категорія могла зникнути після видалення чи редагування товарів — її не враховуємо.
  const selectedCategories = useMemo(
    () => checkedCategories.filter((key) => categories.some((c) => c.key === key)),
    [checkedCategories, categories],
  );
  const results = useMemo(
    () => filterProducts(products, selectedCategories, query),
    [products, selectedCategories, query],
  );

  const toggleCategory = (key: string) =>
    setSelectedCategories((prev) =>
      prev.includes(key) ? prev.filter((c) => c !== key) : [...prev, key],
    );

  return (
    <>
      <div className="flex w-full items-center gap-2 max-[359px]:gap-1.5">
        {categories.length > 1 && (
          <CategoryFilter
            categories={categories}
            selected={selectedCategories}
            onToggle={toggleCategory}
            onReset={() => setSelectedCategories([])}
          />
        )}
        <SearchInput
          value={query}
          onChange={setQuery}
          label={t("shop.searchLabel")}
          placeholder={t("shop.searchPlaceholder")}
          clearLabel={t("shop.clearSearch")}
        />
        {isAdmin && (
          <button
            type="button"
            onClick={() => setAdminOpen(true)}
            aria-label={t("admin.add")}
            aria-haspopup="dialog"
            className={buttonClassName("solid", "h-13 flex-none max-sm:w-13 max-sm:px-0")}
          >
            <PlusIcon />
            <span className="max-sm:hidden">{t("admin.add")}</span>
          </button>
        )}
      </div>

      {cartError && (
        // Лишається на екрані й тоді, коли сторінку прокручено донизу.
        <div className="fixed inset-x-4 bottom-4 z-40 mx-auto max-w-md rounded-md bg-black">
          <FormMessage tone="error">{t("cart.addError")}</FormMessage>
        </div>
      )}

      {products.length === 0 ? (
        <ShopMessage text={t("shop.shelfEmpty")} placeholderLabel={t("common.placeholderAlt")} />
      ) : results.length === 0 ? (
        <ShopMessage text={t("shop.notFound")} placeholderLabel={t("common.placeholderAlt")} />
      ) : (
        <ul className="mt-8 grid grid-cols-2 gap-3 max-[359px]:grid-cols-1 md:grid-cols-3 md:gap-7 lg:grid-cols-4">
          {results.map((product) => (
            <li key={product.id} className="min-w-0">
              <ProductCard
                name={productName(product, locale)}
                article={product.article}
                description={product.description}
                price={product.price === null ? null : formatPrice(product.price, locale)}
                imageUrl={product.imageUrl}
                onSelect={() => setSelected(product)}
                askButton={
                  product.stock === 0 ? (
                    <ContactsModal
                      label={t("shop.askAvailability")}
                      className={buttonClassName(
                        "solid",
                        "h-auto! min-h-11 w-full whitespace-normal! px-2 py-1.5 text-center text-sm leading-tight",
                      )}
                    />
                  ) : undefined
                }
                cartButton={
                  <AddToCartButton
                    productId={product.id}
                    productName={productName(product, locale)}
                    quantity={cartQuantities ? (cartQuantities[product.id] ?? 0) : null}
                    stock={product.stock}
                    onError={setCartError}
                  />
                }
              />
            </li>
          ))}
        </ul>
      )}

      <ProductModal
        // Свіжі дані зі списку: selected міг застаріти після оновлення.
        product={selected && (products.find((p) => p.id === selected.id) ?? selected)}
        cartQuantity={cartQuantities ? (cartQuantities[selected?.id ?? ""] ?? 0) : null}
        onClose={() => setSelected(null)}
      />

      {isAdmin && (
        <Modal
          open={adminOpen}
          onClose={() => {
            setAdminOpen(false);
            // Наступного разу вікно знову відкриється зі згорнутим списком.
            setAdminListOpen(false);
          }}
          title={`${t("admin.title")} (${products.length})`}
          closeLabel={t("common.close")}
          maxWidthClass="max-w-2xl"
        >
          <ProductAdmin
            products={products}
            listOpen={adminListOpen}
            onToggleList={() => setAdminListOpen((v) => !v)}
          />
        </Modal>
      )}
    </>
  );
}
