import type { InputHTMLAttributes, ReactNode } from "react";

export type InputProps = InputHTMLAttributes<HTMLInputElement> & {
  label: string;
  error?: string;
  // Елемент усередині поля праворуч (наприклад, кнопка показу пароля).
  trailing?: ReactNode;
};

export function Input({ label, error, trailing, id, className, ...props }: InputProps) {
  const inputId = id ?? props.name;
  const errorId = `${inputId}-error`;

  return (
    <div className="flex flex-col gap-1.5 text-sm">
      <label htmlFor={inputId} className="text-muted">
        {label}
      </label>
      <div className="relative flex flex-col">
        <input
          id={inputId}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? errorId : undefined}
          className={`rounded-md border bg-black px-3 py-2.5 text-base text-foreground placeholder:text-muted/60 focus:outline-none ${error ? "border-danger" : "border-line focus:border-foreground"} ${trailing ? "pr-12" : ""} ${className ?? ""}`}
          {...props}
        />
        {trailing && <div className="absolute inset-y-0 right-0 flex">{trailing}</div>}
      </div>
      {error && (
        <p id={errorId} role="alert" className="text-danger">
          {error}
        </p>
      )}
    </div>
  );
}
