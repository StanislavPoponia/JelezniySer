// Число товарів поряд зі значком на білій кнопці кошика.
export function CartCount({ count }: { count: number }) {
  return (
    <span className="flex h-4.5 min-w-4.5 items-center justify-center rounded-full bg-background px-1 text-[11px] font-bold leading-none text-foreground">
      {count}
    </span>
  );
}
