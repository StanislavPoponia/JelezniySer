"use client";

import { useTransition } from "react";
import { useTranslations } from "next-intl";
import { CartIcon, CheckIcon } from "@/components/ui/icons";
import { useRouter } from "@/i18n/navigation";
import { addToCart } from "@/lib/cart/mutations";

type AddToCartButtonProps = {
  productId: string;
  productName: string;
  /** Скільки вже в кошику; null — користувач не увійшов. */
  quantity: number | null;
  /** Скільки штук є в наявності. */
  stock: number;
  onError: (failed: boolean) => void;
  /** "large" — у вікні товару, під висоту сусідньої кнопки. */
  size?: "default" | "large";
};

export function AddToCartButton({
  productId,
  productName,
  quantity,
  stock,
  onError,
  size = "default",
}: AddToCartButtonProps) {
  const t = useTranslations("cart");
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  const soldOut = stock === 0;
  // У кошику вже все, що є: показуємо галочку, більше додати не можна.
  const limitReached = !soldOut && quantity !== null && quantity >= stock;

  const handleClick = () => {
    // Гостя відправляємо на реєстрацію; звідти є перехід на вхід.
    if (quantity === null) {
      router.push("/register");
      return;
    }
    onError(false);
    startTransition(async () => {
      try {
        if ((await addToCart(productId)) === "guest") {
          router.push("/register");
          return;
        }
        // Оновлюємо й тоді, коли вперлися в ліміт: наявність могла змінитися.
        router.refresh();
      } catch (error) {
        console.error(error);
        onError(true);
      }
    });
  };

  const hint = soldOut ? t("soldOut") : limitReached ? t("noMore") : t("add");
  const label = `${hint}: ${productName}${quantity ? `. ${t("inCart", { count: quantity })}` : ""}`;

  const look = limitReached
    ? "cursor-default border-foreground bg-foreground text-background"
    : soldOut
      ? "cursor-not-allowed border-line bg-black text-muted opacity-60"
      : "border-line-strong bg-black text-foreground hover:bg-white hover:text-black disabled:cursor-wait disabled:opacity-60";

  return (
    // Підказка на обгортці: над вимкненою кнопкою браузер може її не показати.
    <span title={hint} className="flex flex-none">
      <button
        type="button"
        onClick={handleClick}
        disabled={pending || soldOut || limitReached}
        aria-label={label}
        className={`relative flex items-center justify-center rounded-md border transition-colors ${
          size === "large" ? "h-12 w-12" : "h-11 w-11"
        } ${look}`}
      >
        {limitReached ? <CheckIcon /> : <CartIcon />}
        {!!quantity && (
          <span
            aria-hidden="true"
            className="absolute -right-1.5 -top-1.5 flex h-5 min-w-5 items-center justify-center rounded-full border border-black bg-foreground px-1 text-xs font-bold text-background"
          >
            {quantity}
          </span>
        )}
        <span role="status" className="sr-only">
          {limitReached ? t("noMore") : ""}
        </span>
      </button>
    </span>
  );
}
