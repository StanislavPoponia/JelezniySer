export type AuthField = "email" | "password" | "confirmPassword";

// Стан форми авторизації. `error` і `fieldErrors` — ключі повідомлень у messages (auth.errors.*).
export type AuthFormState = {
  error?: string;
  fieldErrors?: Partial<Record<AuthField, string>>;
  success?: boolean;
} | null;
