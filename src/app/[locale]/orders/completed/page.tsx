import { getTranslations, setRequestLocale } from "next-intl/server";
import { AdminOrders } from "@/components/orders/AdminOrders";
import { buttonClassName } from "@/components/ui/Button";
import { PageBackground } from "@/components/ui/PageBackground";
import { PageHeader } from "@/components/ui/PageHeader";
import { Link, redirect } from "@/i18n/navigation";
import { getIsAdmin } from "@/lib/auth/is-admin";
import { getOrderProducts, getOrders } from "@/lib/orders/queries";
import shopGarage from "../../../../../public/images/shop-garage.jpg";

// Архів адміна: усі виконані замовлення.
export default async function CompletedOrdersPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);

  if (!(await getIsAdmin())) {
    return redirect({ href: "/", locale });
  }

  const [t, orders] = await Promise.all([
    getTranslations(),
    getOrders({ all: true, statuses: ["completed"] }),
  ]);
  const products = await getOrderProducts(orders);

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
      <PageBackground image={shopGarage} />
      <PageHeader
        title={t("orders.completedTitle")}
        intro={t("orders.completedIntro")}
        action={
          <Link href="/orders" className={buttonClassName("outline", "h-12 px-6")}>
            {t("orders.backToOrders")}
          </Link>
        }
      />

      {orders.length === 0 ? (
        <p className="py-12 text-center text-muted">{t("orders.completedEmpty")}</p>
      ) : (
        <AdminOrders orders={orders} products={products} />
      )}
    </div>
  );
}
