import { getTranslations, setRequestLocale } from "next-intl/server";
import { CartView } from "@/components/cart/CartView";
import { PageBackground } from "@/components/ui/PageBackground";
import { PageHeader } from "@/components/ui/PageHeader";
import { redirect } from "@/i18n/navigation";
import { getCart } from "@/lib/cart/queries";
import { getOrders } from "@/lib/orders/queries";
import { createClient } from "@/lib/supabase/server";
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

  const [t, orders] = await Promise.all([getTranslations(), getOrders()]);
  // Ім'я з реєстрації лежить у метаданих користувача (токен), окремий запит у базу не потрібен.
  const { data: auth } = await (await createClient()).auth.getClaims();
  const fullName = String(auth?.claims?.user_metadata?.full_name ?? "").trim();

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
      <PageBackground image={shopGarage} />
      <PageHeader
        title={t("cart.title")}
        action={
          fullName ? (
            <p className="max-w-xs break-words text-right text-lg text-foreground">
              {t("cart.customer")}
              <br />
              {fullName}
            </p>
          ) : undefined
        }
      />
      <CartView
        items={cart.items}
        orders={orders}
        defaultName={fullName}
        defaultEmail={String(auth?.claims?.email ?? "")}
      />
    </div>
  );
}
