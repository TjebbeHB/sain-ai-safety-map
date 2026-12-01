import React, { useState, useEffect, useRef, useCallback } from "react";
import { createPortal } from "react-dom";

interface TooltipState {
  visible: boolean;
  text: string;
  top: number;
  left: number;
  placement: "top" | "bottom";
  arrowOffset: number;
}

/**
 * Checks whether an element should show a tooltip and resolves the tooltip text.
 * Covers:
 * 1. Explicit data-tooltip
 * 2. Native title or stashed data-cached-title
 * 3. Explicit full text (data-full-text / data-full-name)
 * 4. CSS overflow truncation (scrollWidth > clientWidth or scrollHeight > clientHeight)
 */
function resolveTooltipText(el: HTMLElement): { shouldShow: boolean; text: string } {
  // If element explicitly opts out or is inside Radix popper
  if (el.closest('[data-no-tooltip="true"], [data-radix-popper-content-wrapper]')) {
    return { shouldShow: false, text: "" };
  }

  // 1. Explicit data-tooltip
  const explicitTooltip = el.getAttribute("data-tooltip");
  if (explicitTooltip && explicitTooltip.trim()) {
    return { shouldShow: true, text: explicitTooltip.trim() };
  }

  // 2. Title attribute (native or stashed)
  const nativeTitle = el.getAttribute("title");
  const cachedTitle = el.getAttribute("data-cached-title");
  const titleCandidate = (nativeTitle || cachedTitle || "").trim();
  if (titleCandidate) {
    return { shouldShow: true, text: titleCandidate };
  }

  // 3. Explicit full text / truncation
  const explicitFullText = (el.getAttribute("data-full-text") || el.getAttribute("data-full-name") || "").trim();
  const rawInnerText = (el.innerText || el.textContent || "").trim();

  // Horizontal overflow: scrollWidth exceeds clientWidth
  const isHorizontallyTruncated = el.scrollWidth > el.clientWidth + 1;

  // Vertical overflow: scrollHeight exceeds clientHeight
  const isVerticallyTruncated = el.scrollHeight > el.clientHeight + 1;

  // Explicit truncated content (e.g. text already ends with ellipsis or shorter than fullText)
  const isExplicitlyTruncated = Boolean(
    explicitFullText &&
      explicitFullText !== rawInnerText &&
      (rawInnerText.includes("…") || rawInnerText.includes("...") || rawInnerText.length < explicitFullText.length - 2)
  );

  const isTruncated = isHorizontallyTruncated || isVerticallyTruncated || isExplicitlyTruncated;

  if (isTruncated && (explicitFullText || rawInnerText)) {
    return {
      shouldShow: true,
      text: explicitFullText || rawInnerText,
    };
  }

  return { shouldShow: false, text: "" };
}

/**
 * FloatingTruncateTooltip
 *
 * Universal floating tooltip ("mooi blauw tekstblokje") that appears across the application
 * on hover for any title, tooltip, or truncated organization/person/label.
 * Uniform design tokens: SAIN navy (#021c4d/95), glass border, backdrop-blur, smooth caret.
 */
export const FloatingTruncateTooltip: React.FC = () => {
  const [tooltipState, setTooltipState] = useState<TooltipState>({
    visible: false,
    text: "",
    top: 0,
    left: 0,
    placement: "top",
    arrowOffset: 0,
  });

  const currentTargetRef = useRef<HTMLElement | null>(null);
  const showTimerRef = useRef<number | null>(null);

  const hideTooltip = useCallback(() => {
    if (showTimerRef.current) {
      window.clearTimeout(showTimerRef.current);
      showTimerRef.current = null;
    }

    if (currentTargetRef.current) {
      const el = currentTargetRef.current;
      // Restore cached native title if any
      const cached = el.getAttribute("data-cached-title");
      if (cached) {
        el.setAttribute("title", cached);
        el.removeAttribute("data-cached-title");
      }
      currentTargetRef.current = null;
    }

    setTooltipState((prev) => (prev.visible ? { ...prev, visible: false } : prev));
  }, []);

  const calculatePosition = (target: HTMLElement, text: string) => {
    const rect = target.getBoundingClientRect();
    const targetCenterX = rect.left + rect.width / 2;

    const estimatedHalfWidth = Math.min(160, (window.innerWidth - 32) / 2);
    const clampedLeft = Math.max(
      estimatedHalfWidth + 16,
      Math.min(window.innerWidth - estimatedHalfWidth - 16, targetCenterX)
    );
    const rawArrowOffset = targetCenterX - clampedLeft;
    const maxArrowOffset = Math.max(0, estimatedHalfWidth - 16);
    const arrowOffset = Math.max(-maxArrowOffset, Math.min(maxArrowOffset, rawArrowOffset));

    // Check if there is enough space above the element (min 44px)
    const spaceAbove = rect.top;
    const placement: "top" | "bottom" = spaceAbove >= 44 ? "top" : "bottom";
    const gap = 8;
    const top = placement === "top" ? rect.top - gap : rect.bottom + gap;

    return {
      visible: true,
      text,
      top,
      left: clampedLeft,
      placement,
      arrowOffset,
    };
  };

  useEffect(() => {
    const handleMouseOver = (e: MouseEvent) => {
      const rawTarget = e.target as HTMLElement | null;
      if (!rawTarget) return;

      // Ignore floating tooltip itself, MapLibre popups (they have their own blue card), or Radix popovers
      if (
        rawTarget.closest?.(
          '[data-floating-tooltip="true"], .maplibregl-popup, [data-radix-popper-content-wrapper]'
        )
      ) {
        return;
      }

      // Find closest element that can have a tooltip or be truncated
      const target = rawTarget.closest?.(
        '[title], [data-cached-title], [data-tooltip], [data-full-text], [data-full-name], .truncate, [class*="line-clamp-"], [class*="truncate"]'
      ) as HTMLElement | null;

      if (!target) {
        if (currentTargetRef.current && !rawTarget.closest?.('[data-floating-tooltip="true"]')) {
          hideTooltip();
        }
        return;
      }

      // If already hovering on the same element, keep it
      if (currentTargetRef.current === target) return;

      // If switching directly from another element, restore previous element's title
      if (currentTargetRef.current && currentTargetRef.current !== target) {
        const cached = currentTargetRef.current.getAttribute("data-cached-title");
        if (cached) {
          currentTargetRef.current.setAttribute("title", cached);
          currentTargetRef.current.removeAttribute("data-cached-title");
        }
      }

      // Clear any pending show timer
      if (showTimerRef.current) {
        window.clearTimeout(showTimerRef.current);
        showTimerRef.current = null;
      }

      currentTargetRef.current = target;

      // Show after a brief delay (100ms) for responsive, jitter-free interaction
      showTimerRef.current = window.setTimeout(() => {
        if (currentTargetRef.current === target) {
          // Stash native title so the browser's default white tooltip never triggers
          if (target.hasAttribute("title")) {
            const titleVal = target.getAttribute("title");
            if (titleVal) {
              if (!target.hasAttribute("aria-label")) {
                target.setAttribute("aria-label", titleVal);
              }
              target.setAttribute("data-cached-title", titleVal);
              target.removeAttribute("title");
            }
          }

          // Resolve tooltip text ONLY when hovering has settled (avoids layout thrashing on mouse transit)
          const { shouldShow, text } = resolveTooltipText(target);
          if (!shouldShow || !text) {
            hideTooltip();
            return;
          }

          const nextState = calculatePosition(target, text);
          setTooltipState(nextState);
        }
      }, 100);
    };

    const handleMouseOut = (e: MouseEvent) => {
      const related = e.relatedTarget as HTMLElement | null;
      if (currentTargetRef.current && (!related || !currentTargetRef.current.contains(related))) {
        hideTooltip();
      }
    };

    const handleScrollOrResizeOrClick = () => {
      hideTooltip();
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        hideTooltip();
      }
    };

    // Attach listeners with capture on mouseover to intercept title before native browser timer starts
    document.addEventListener("mouseover", handleMouseOver, { passive: true, capture: true });
    document.addEventListener("mouseout", handleMouseOut, { passive: true });
    document.addEventListener("click", handleScrollOrResizeOrClick, { passive: true });
    window.addEventListener("scroll", handleScrollOrResizeOrClick, { passive: true, capture: true });
    window.addEventListener("resize", handleScrollOrResizeOrClick, { passive: true });
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("mouseover", handleMouseOver, { capture: true });
      document.removeEventListener("mouseout", handleMouseOut);
      document.removeEventListener("click", handleScrollOrResizeOrClick);
      window.removeEventListener("scroll", handleScrollOrResizeOrClick, { capture: true });
      window.removeEventListener("resize", handleScrollOrResizeOrClick);
      document.removeEventListener("keydown", handleKeyDown);

      if (showTimerRef.current) window.clearTimeout(showTimerRef.current);
    };
  }, [hideTooltip]);

  if (!tooltipState.visible || !tooltipState.text) {
    return null;
  }

  return createPortal(
    <div
      data-floating-tooltip="true"
      className="pointer-events-none fixed z-[99999] transition-opacity duration-150 ease-out select-none"
      style={{
        top: `${tooltipState.top}px`,
        left: `${tooltipState.left}px`,
        transform: tooltipState.placement === "top" ? "translate(-50%, -100%)" : "translate(-50%, 0)",
      }}
    >
      <div className="relative rounded-xl bg-[#021c4d]/95 dark:bg-[#1f2128]/95 text-white border border-white/15 px-3 py-1.5 text-xs font-semibold font-ui leading-snug shadow-xl shadow-black/35 backdrop-blur-xl max-w-xs sm:max-w-md break-words text-center animate-in fade-in zoom-in-95 duration-150">
        <span>{tooltipState.text}</span>
        {/* Subtiel pijltje / caret wijzend naar het element */}
        <div
          className={`absolute w-0 h-0 border-x-4 border-x-transparent ${
            tooltipState.placement === "top"
              ? "top-full border-t-4 border-t-[#021c4d]/95 dark:border-t-[#1f2128]/95"
              : "bottom-full border-b-4 border-b-[#021c4d]/95 dark:border-b-[#1f2128]/95"
          }`}
          style={{
            left: `calc(50% + ${tooltipState.arrowOffset}px)`,
            transform: "translateX(-50%)",
          }}
        />
      </div>
    </div>,
    document.body
  );
};
