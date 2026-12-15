import { getTranslations } from "next-intl/server";
import { ContactsModal } from "@/components/contacts/ContactsModal";
import { getIsAdmin } from "@/lib/auth/is-admin";
import { getOrdersCount } from "@/lib/orders/queries";
import { NavLink } from "./NavLink";
import { NavWheel } from "./NavWheel";
import { navLabelClass } from "./navLabel";

type NavLinksProps = {
  orientation?: "row" | "column";
};

const linkClass =
  "rounded-md py-2 pl-7 pr-1.5 text-sm font-medium text-muted transition-colors hover:text-foreground aria-[current=page]:text-foreground";

export async function NavLinks({ orientation = "row" }: NavLinksProps) {
  const [t, isAdmin] = await Promise.all([getTranslations("nav"), getIsAdmin()]);
  // Кількість замовлень клієнтів — лише адміну (база й так віддає всі замовлення тільки йому).
  const ordersCount = isAdmin ? await getOrdersCount() : 0;
  // Зліва в пунктів є місце під колесо, тому для рівного центрування додаємо стільки ж справа:
  // у рядку — один відступ на все меню, у колонці — кожному пункту.
  const direction =
    orientation === "row"
      ? "flex-row items-center gap-3 pr-5.5 xl:gap-8"
      : "flex-col items-center gap-3 *:pr-7!";

  // Білі лінії між пунктами — лише в бургер-меню.
  const divider = orientation === "column" && (
    <span aria-hidden="true" className="h-px w-full bg-line-strong" />
  );

  return (
    <nav className={`flex ${direction}`}>
      <ContactsModal
        className={`group/nav relative ${linkClass} text-left`}
        labelClassName={navLabelClass}
        icon={<NavWheel />}
      />
      {divider}
      <NavLink href="/shop" className={linkClass}>
        {t("shop")}
      </NavLink>
      {divider}
      <NavLink href="/repair" className={linkClass}>
        {t("repair")}
      </NavLink>
      {divider}
      <NavLink href="/collection" className={linkClass}>
        {t(isAdmin ? "collectionAdmin" : "collection")}
      </NavLink>
      {isAdmin && (
        <>
          {divider}
          <NavLink href="/orders" className={`${linkClass}${ordersCount > 0 ? " text-foreground!" : ""}`}>
            {t("orders")}
            {ordersCount > 0 && (
              <span
                aria-label={String(ordersCount)}
                className="ml-0.5 inline-flex h-4.5 min-w-4.5 -translate-y-1 items-center justify-center rounded-full bg-foreground px-1 align-middle text-[11px] font-bold leading-none text-background"
              >
                {ordersCount}
              </span>
            )}
          </NavLink>
        </>
      )}
    </nav>
  );
}
