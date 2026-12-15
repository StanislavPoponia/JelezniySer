"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { ContactList } from "@/components/contacts/ContactList";
import { buttonClassName } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { MotoPlaceholder } from "@/components/ui/MotoPlaceholder";
import { Link } from "@/i18n/navigation";
import type { CartItem } from "@/types/cart";
import type { Order } from "@/types/order";
import { CartList } from "./CartList";
import { OrdersModal } from "./OrdersModal";

type CartViewProps = {
  /** null — кошик не вдалося завантажити */
  items: CartItem[] | null;
  orders: Order[];
  defaultName: string;
  defaultEmail: string;
};

// Сторінка кошика. Живе й тоді, коли кошик став порожнім після замовлення,
// тому вікно контактів, відкрите після «Замовити», не зникає.
export function CartView({ items, orders, defaultName, defaultEmail }: CartViewProps) {
  const t = useTranslations();
  const [contactsOpen, setContactsOpen] = useState(false);

  return (
    <>
      {orders.length > 0 && (
        <div className="mx-auto mb-5 flex max-w-3xl justify-start">
          <OrdersModal orders={orders} />
        </div>
      )}

      {items?.length ? (
        <CartList
          items={items}
          defaultName={defaultName}
          defaultEmail={defaultEmail}
          onOrdered={() => setContactsOpen(true)} />
      ) : (
        <div className="flex flex-col items-center gap-4">
          <MotoPlaceholder label={t("common.placeholderAlt")} className="w-full max-w-xl" />
          <p className="text-muted">{items ? t("cart.empty") : t("cart.error")}</p>
          {items && (
            <Link href="/shop" className={buttonClassName("solid", "h-12 px-7")}>
              {t("cart.toShop")}
            </Link>
          )}
        </div>
      )}

      <Modal
        open={contactsOpen}
        onClose={() => setContactsOpen(false)}
        title={t("contacts.title")}
        closeLabel={t("common.close")}
        maxWidthClass="max-w-xl"
      >
        <ContactList />
      </Modal>
    </>
  );
}
