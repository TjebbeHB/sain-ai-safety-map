import { useEffect, useRef, useState } from "react";

export interface ContainerSize {
  width: number;
  height: number;
}

/**
 * Measures container dimensions synchronously on mount (avoiding initial 0x0 race
 * conditions) and tracks subsequent resizes via ResizeObserver.
 * Ignores collapsed 0x0 observations while inside hidden tab layers.
 */
export function useContainerSize<T extends HTMLElement>() {
  const ref = useRef<T | null>(null);
  const [size, setSize] = useState<ContainerSize>({ width: 0, height: 0 });

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const updateIfPositive = (rawW: number, rawH: number) => {
      const nextW = Math.floor(rawW);
      const nextH = Math.floor(rawH);
      if (nextW <= 0 || nextH <= 0) return;
      setSize((prev) =>
        prev.width === nextW && prev.height === nextH
          ? prev
          : { width: nextW, height: nextH }
      );
    };

    const rect = el.getBoundingClientRect();
    updateIfPositive(rect.width, rect.height);

    const observer = new ResizeObserver(([entry]) => {
      if (!entry) return;
      updateIfPositive(entry.contentRect.width, entry.contentRect.height);
    });
    observer.observe(el);

    return () => observer.disconnect();
  }, []);

  return [ref, size] as const;
}
