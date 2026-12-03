"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { Input, type InputProps } from "./Input";

type PasswordInputProps = Omit<InputProps, "type" | "trailing">;

export function PasswordInput(props: PasswordInputProps) {
  const t = useTranslations("auth");
  const [visible, setVisible] = useState(false);

  return (
    <Input
      {...props}
      type={visible ? "text" : "password"}
      autoCapitalize="none"
      spellCheck={false}
      trailing={
        <button
          type="button"
          onClick={() => setVisible((value) => !value)}
          aria-label={t(visible ? "hidePassword" : "showPassword")}
          title={t(visible ? "hidePassword" : "showPassword")}
          className="flex w-12 cursor-pointer items-center justify-center rounded-md text-muted hover:text-foreground"
        >
          <svg
            viewBox="0 0 24 24"
            width="20"
            height="20"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            {visible ? (
              // Відкрите око: пароль видно.
              <>
                <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7Z" />
                <circle cx="12" cy="12" r="3" />
              </>
            ) : (
              // Закрите око: пароль приховано.
              <>
                <path d="M2 9s3.5 6 10 6 10-6 10-6" />
                <path d="M12 15v3.5M6.5 13.5 4.5 16.5M17.5 13.5l2 3" />
              </>
            )}
          </svg>
        </button>
      }
    />
  );
}
