import { getTranslations, setRequestLocale } from "next-intl/server";
import { AdminOrders } from "@/components/orders/AdminOrders";
import { PageBackground } from "@/components/ui/PageBackground";
import { PageHeader } from "@/components/ui/PageHeader";
import { buttonClassName } from "@/components/ui/Button";
import { Link, redirect } from "@/i18n/navigation";
import { getIsAdmin } from "@/lib/auth/is-admin";
import { getOrderProducts, getOrders } from "@/lib/orders/queries";
import shopGarage from "../../../../public/images/shop-garage.jpg";

// Сторінка адміна: усі замовлення клієнтів з контактами, товарами й кількістю.
export default async function OrdersPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);

  // Лише для адміна: решту відправляємо на головну (дані й так захищає база).
  if (!(await getIsAdmin())) {
    return redirect({ href: "/", locale });
  }

  const [t, orders] = await Promise.all([getTranslations(), getOrders({ all: true, statuses: ["active"] })]);
  const products = await getOrderProducts(orders);

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
      <PageBackground image={shopGarage} />
      <PageHeader
        title={t("orders.adminTitle")}
        intro={t("orders.adminIntro")}
        action={
          <Link href="/orders/completed" className={buttonClassName("outline", "h-12 px-6")}>
            {t("orders.completedPage")}
          </Link>
        }
      />

      {orders.length === 0 ? (
        <p className="py-12 text-center text-muted">{t("orders.adminEmpty")}</p>
      ) : (
        <AdminOrders orders={orders} products={products} />
      )}
    </div>
  );
}
