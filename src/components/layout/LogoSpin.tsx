"use client";

import type { ReactNode } from "react";
import { useTouchSpin } from "./useTouchSpin";

// Обгортка для логотипа без посилання (футер): дотик крутить колесо, а зупиняє його useTouchSpin.
export function LogoSpin({ children }: { children: ReactNode }) {
  const { ref, spinning, toggle, stop } = useTouchSpin<HTMLDivElement>();

  return (
    <div
      ref={ref}
      data-spin={spinning}
      onClick={toggle}
      onPointerCancel={stop}
      className="shrink-0"
    >
      {children}
    </div>
  );
}
