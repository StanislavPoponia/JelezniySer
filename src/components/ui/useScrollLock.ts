import { useEffect } from "react";

// Кілька вікон можуть бути відкриті разом (наприклад, збільшене фото над карткою),
// тому рахуємо їх: сторінку розблоковуємо, лише коли закрито останнє.
let locks = 0;
let previous = { html: "", body: "" };

/** Поки active === true, сторінка за модальним вікном не гортається (ні колесом, ні дотиком). */
export function useScrollLock(active: boolean) {
  useEffect(() => {
    if (!active) return;
    const { documentElement: html, body } = document;
    if (locks++ === 0) {
      previous = { html: html.style.overflow, body: body.style.overflow };
      html.style.overflow = "hidden";
      body.style.overflow = "hidden";
    }
    return () => {
      if (--locks === 0) {
        html.style.overflow = previous.html;
        body.style.overflow = previous.body;
      }
    };
  }, [active]);
}
