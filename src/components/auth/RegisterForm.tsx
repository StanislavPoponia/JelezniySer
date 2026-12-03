"use client";

import { startTransition, useActionState, useEffect, useRef, type FormEvent } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { signUp } from "@/lib/auth/actions";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { PasswordInput } from "@/components/ui/PasswordInput";
import type { AuthField } from "@/types/auth";
import { FormMessage } from "./FormMessage";

export function RegisterForm() {
  const t = useTranslations("auth");
  const locale = useLocale();
  const [state, action, pending] = useActionState(signUp, null);
  const formRef = useRef<HTMLFormElement>(null);

  // Після невдалої спроби переводимо курсор у перше поле з помилкою.
  useEffect(() => {
    formRef.current?.querySelector<HTMLInputElement>('[aria-invalid="true"]')?.focus();
  }, [state]);

  // Відправляємо вручну: звичайний `action` очищає всі поля після відповіді сервера.
  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    startTransition(() => action(formData));
  }

  function fieldError(field: AuthField) {
    const key = state?.fieldErrors?.[field];
    return key ? t(`errors.${key}`) : undefined;
  }

  if (state?.success) {
    return <FormMessage tone="success">{t("register.checkEmail")}</FormMessage>;
  }

  return (
    <form
      ref={formRef}
      action={action}
      onSubmit={handleSubmit}
      noValidate
      className="hover-fields flex flex-col gap-4"
    >
      <input type="hidden" name="locale" value={locale} />
      <Input label={t("fullName")} name="fullName" type="text" autoComplete="name" />
      <Input
        label={t("email")}
        name="email"
        type="email"
        autoComplete="email"
        required
        error={fieldError("email")}
      />
      <PasswordInput
        label={t("password")}
        name="password"
        autoComplete="new-password"
        required
        error={fieldError("password")}
      />
      <PasswordInput
        label={t("confirmPassword")}
        name="confirmPassword"
        autoComplete="new-password"
        required
        error={fieldError("confirmPassword")}
      />
      {state?.error && (
        <FormMessage tone="error">{t(`errors.${state.error}`)}</FormMessage>
      )}
      <Button type="submit" variant="solid" disabled={pending}>
        {t("register.submit")}
      </Button>
      <p className="text-sm text-muted">
        {t("register.haveAccount")}{" "}
        <Link href="/login" className="text-foreground underline">
          {t("register.toLogin")}
        </Link>
      </p>
    </form>
  );
}
