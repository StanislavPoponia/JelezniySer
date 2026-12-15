"use client";

import { useId, useState, type FormEvent } from "react";
import { useLocale, useTranslations } from "next-intl";
import { FormMessage } from "@/components/auth/FormMessage";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { submitOrder } from "@/lib/orders/actions";

type OrderFormProps = {
  defaultName: string;
  defaultEmail: string;
  /** Замовлення оформлено. */
  onDone: () => void;
};

// Контакти клієнта перед оформленням замовлення.
export function OrderForm({ defaultName, defaultEmail, onDone }: OrderFormProps) {
  const t = useTranslations("cart.form");
  const locale = useLocale();
  const id = useId();
  const [name, setName] = useState(defaultName);
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState(defaultEmail);
  const [failed, setFailed] = useState(false);
  const [busy, setBusy] = useState(false);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setFailed(false);
    try {
      const result = await submitOrder({ name, phone, email, locale });
      if (result.ok) {
        onDone();
        return;
      }
    } catch (error) {
      console.error(error);
    }
    setFailed(true);
    setBusy(false);
  };

  return (
    <form onSubmit={submit} className="grid gap-3.5">
      <Input
        id={`${id}-name`}
        label={t("name")}
        value={name}
        onChange={(e) => setName(e.target.value)}
        autoComplete="name"
        required
        pattern=".*\S.*"
      />
      <Input
        id={`${id}-phone`}
        label={t("phone")}
        type="tel"
        value={phone}
        onChange={(e) => setPhone(e.target.value)}
        autoComplete="tel"
        placeholder="+380…"
        required
        minLength={10}
      />
      <Input
        id={`${id}-email`}
        label={t("email")}
        type="email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        autoComplete="email"
        required
      />
      <p className="text-sm text-muted">{t("hint")}</p>
      {failed && <FormMessage tone="error">{t("error")}</FormMessage>}
      <Button type="submit" variant="solid" disabled={busy} className="justify-self-start">
        {busy ? t("sending") : t("submit")}
      </Button>
    </form>
  );
}
