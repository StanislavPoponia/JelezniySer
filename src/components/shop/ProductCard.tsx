import type { ReactNode } from "react";
import { useTranslations } from "next-intl";
import { ProductPhoto } from "./ProductPhoto";

type ProductCardProps = {
  name: string;
  article: string;
  description: string | null;
  /** Уже відформатована ціна; null — ціну не вказано. */
  price: string | null;
  imageUrl: string | null;
  onSelect: () => void;
  /** Кнопка кошика в правому нижньому куті. */
  cartButton: ReactNode;
  /** Товару немає в наявності: замість ціни й кошика — кнопка «Дізнатись про наявність». */
  askButton?: ReactNode;
};

// Скільки слів опису показуємо на картці.
const PREVIEW_WORDS = 4;

/** Перші слова опису; якщо є ще текст — з трьома крапками. */
function previewText(text: string): string {
  const words = text.trim().split(/\s+/);
  if (words.length <= PREVIEW_WORDS) return words.join(" ");
  return `${words.slice(0, PREVIEW_WORDS).join(" ").replace(/[.,;:!?–—-]+$/, "")}…`;
}

// Висота тексту фіксована (назва — 2 рядки, опис і артикул — по 1), щоб картки
// не змінювали розмір, коли при фільтрації з'являються довші назви.
export function ProductCard({
  name,
  article,
  description,
  price,
  imageUrl,
  onSelect,
  cartButton,
  askButton,
}: ProductCardProps) {
  const t = useTranslations();

  // Кнопка кошика лежить поверх картки, а не всередині: кнопки не можна вкладати одна в одну.
  return (
    <div className="group/card relative h-full transition hover:-translate-y-0.5 has-focus-visible:-translate-y-0.5 motion-reduce:transform-none motion-reduce:transition-none">
      <button
        type="button"
        onClick={onSelect}
        className="flex h-full w-full min-w-0 flex-col gap-2 rounded-lg border border-line bg-surface px-3.5 pb-3 pt-3.5 text-left transition-colors group-hover/card:border-foreground focus-visible:border-foreground motion-reduce:transition-none"
      >
        <ProductPhoto imageUrl={imageUrl} placeholderLabel={t("common.placeholderAlt")} />
        <span
          title={name}
          className="line-clamp-2 min-h-[2.6em] whitespace-normal break-words text-base font-semibold leading-[1.3] hyphens-auto"
        >
          {name}
        </span>
        {/* Один рядок: на вузькій картці він обрізається раніше, теж із крапками.
            Без опису місце лишається порожнім, щоб картки були однакові. */}
        <span className="min-h-[1.4em] truncate text-sm leading-[1.4] text-muted">
          {description && previewText(description)}
        </span>
        <span className="truncate text-xs text-muted">
          {t("shop.article")}: {article}
        </span>
        {/* Рядок ціни: праворуч лишається місце під кнопку кошика. */}
        <span className="mt-auto flex h-11 w-full min-w-0 items-center pr-13">
          {!askButton && <span className="truncate text-base font-extrabold sm:text-lg">{price}</span>}
        </span>
      </button>
      {askButton ? (
        <div className="absolute inset-x-3.5 bottom-3">{askButton}</div>
      ) : (
        <div className="absolute bottom-3 right-3.5">{cartButton}</div>
      )}
    </div>
  );
}
