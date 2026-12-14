import { getTranslations, setRequestLocale } from "next-intl/server";
import { ShopCatalog } from "@/components/shop/ShopCatalog";
import { ShopMessage } from "@/components/shop/ShopMessage";
import { PageBackground } from "@/components/ui/PageBackground";
import { PageHeader } from "@/components/ui/PageHeader";
import { getIsAdmin } from "@/lib/auth/is-admin";
import { getCart } from "@/lib/cart/queries";
import { getProducts } from "@/lib/products/queries";
import shopGarage from "../../../../public/images/shop-garage.jpg";

export default async function ShopPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations();
  const [products, isAdmin, cart] = await Promise.all([getProducts(), getIsAdmin(), getCart()]);
  // null — гість; порожній об'єкт — кошик порожній або не завантажився.
  const cartQuantities = cart
    ? Object.fromEntries((cart.items ?? []).map((item) => [item.product.id, item.quantity]))
    : null;

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
      <PageBackground image={shopGarage} />
      <PageHeader title={t("shop.title")} />
      {products ? (
        <ShopCatalog
          products={products}
          isAdmin={isAdmin}
          cartQuantities={cartQuantities}
        />
      ) : (
        <ShopMessage text={t("shop.error")} placeholderLabel={t("common.placeholderAlt")} />
      )}
    </div>
  );
}
