"use client";

import { useEffect, useRef, useState } from "react";

// На сенсорних екранах немає наведення, тому колесо логотипа вмикається дотиком,
// а зупиняється повторним дотиком, дотиком будь-де на екрані або прокручуванням.
export function useTouchSpin<T extends Element>() {
  const [spinning, setSpinning] = useState(false);
  const ref = useRef<T>(null);

  useEffect(() => {
    if (!spinning) return;
    // Дотики по самому логотипу тут пропускаємо: ними керує toggle.
    const stopOutside = (event: Event) => {
      if (!ref.current?.contains(event.target as Node)) setSpinning(false);
    };
    // Подію scroll не слухаємо: клік по логотипу сам прокручує сторінку вгору.
    const events = ["pointerdown", "touchmove", "wheel"] as const;
    const options = { capture: true, passive: true };
    events.forEach((name) => document.addEventListener(name, stopOutside, options));
    return () => {
      events.forEach((name) => document.removeEventListener(name, stopOutside, options));
    };
  }, [spinning]);

  const toggle = () => {
    if (window.matchMedia("(hover: none)").matches) setSpinning((v) => !v);
  };
  // Прокручування, почате з самого логотипа: браузер скасовує дотик.
  const stop = () => setSpinning(false);

  return { ref, spinning, toggle, stop };
}
