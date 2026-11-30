import { getLocale, getTranslations } from "next-intl/server";
import { signOut } from "@/lib/auth/actions";
import { buttonClassName } from "@/components/ui/Button";
import { CartIcon } from "@/components/ui/icons";
import { CartCount } from "./CartCount";
import { NavLink } from "./NavLink";

type UserMenuProps = {
  isLoggedIn: boolean;
  /** Кількість товарів у кошику; коли вони є, кнопка кошика стає білою. */
  cartCount?: number;
  orientation?: "row" | "column";
};

// «Увійти»: колесо стоїть у рядку поруч із написом, тому вони центруються разом.
// Поки колеса не видно, його ширина нульова й по центру лишається сам напис.
const loginClass = [
  "min-w-28 gap-0! [&>span]:origin-center",
  "[&>svg]:static [&>svg]:w-0 [&>svg]:translate-y-0 [&>svg]:transition-[scale,opacity,width,margin]",
  "[&:is(:hover,:focus-visible,[aria-current=page])>svg]:mr-1.5",
  "[&:is(:hover,:focus-visible,[aria-current=page])>svg]:w-5.5",
].join(" ");

// Порожній «Кошик»: колесо всередині кнопки, тож сірий фон при наведенні охоплює і його.
const emptyCartClass = "pl-8 pr-3 [&>span]:origin-center [&>svg]:left-1";

// Білий «Кошик» із товарами: колесо поза кнопкою, поруч зліва (у хедері для нього відступ ml-7).
const filledCartClass =
  "[&>span]:origin-center [&>svg]:right-full [&>svg]:left-auto [&>svg]:mr-1.5 [&>svg]:text-foreground";

export async function UserMenu({ isLoggedIn, cartCount = 0, orientation = "row" }: UserMenuProps) {
  const t = await getTranslations("nav");
  const locale = await getLocale();
  // Кнопки завжди в один ряд; у бургер-меню (column) — по центру.
  const direction = orientation === "row" ? "flex-row items-center" : "flex-row items-center justify-center";

  if (!isLoggedIn) {
    return (
      <div className={`flex gap-2 ${direction}`}>
        <NavLink href="/login" className={buttonClassName("outline", loginClass)}>
          {t("login")}
        </NavLink>
      </div>
    );
  }

  return (
    <div className={`flex gap-2 ${direction}`}>
      <NavLink
        href="/cart"
        // Напис росте від центру й не торкається країв.
        className={
          cartCount > 0
            ? buttonClassName(
                "solid",
                `px-3! ${filledCartClass} ${orientation === "row" ? "ml-7" : ""}`,
              )
            : buttonClassName("ghost", emptyCartClass)
        }
      >
        <CartIcon className="h-4.5 w-4.5" />
        {t("cart")}
        {cartCount > 0 && <CartCount count={cartCount} />}
      </NavLink>
      <form action={signOut} className="contents">
        <input type="hidden" name="locale" value={locale} />
        <button type="submit" className={buttonClassName("outline", "min-w-28")}>
          {t("logout")}
        </button>
      </form>
    </div>
  );
}
