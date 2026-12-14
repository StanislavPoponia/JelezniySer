import { getTranslations, setRequestLocale } from "next-intl/server";
import { CartList } from "@/components/cart/CartList";
import { buttonClassName } from "@/components/ui/Button";
import { MotoPlaceholder } from "@/components/ui/MotoPlaceholder";
import { PageBackground } from "@/components/ui/PageBackground";
import { PageHeader } from "@/components/ui/PageHeader";
import { Link, redirect } from "@/i18n/navigation";
import { getCart } from "@/lib/cart/queries";
import shopGarage from "../../../../public/images/shop-garage.jpg";

export default async function CartPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);

  // Кошик доступний лише залогіненим користувачам.
  const cart = await getCart();
  if (!cart) {
    return redirect({ href: "/login", locale });
  }

  const t = await getTranslations();

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
      <PageBackground image={shopGarage} />
      <PageHeader title={t("cart.title")} />
      {cart.items?.length ? (
        <CartList items={cart.items} />
      ) : (
        <div className="flex flex-col items-center gap-4">
          <MotoPlaceholder label={t("common.placeholderAlt")} className="w-full max-w-xl" />
          <p className="text-muted">{cart.items ? t("cart.empty") : t("cart.error")}</p>
          {cart.items && (
            <Link href="/shop" className={buttonClassName("solid", "h-12 px-7")}>
              {t("cart.toShop")}
            </Link>
          )}
        </div>
      )}
    </div>
  );
}
