import type { PopoverLayout, PopoverSize, RectBox, ViewportSize } from "../types";

export function computeSpotlightRect(target: RectBox, padding = 8): RectBox {
  const top = Math.max(0, target.top - padding);
  const left = Math.max(0, target.left - padding);
  const bottom = target.top + target.height + padding;
  const right = target.left + target.width + padding;

  return {
    top,
    left,
    width: Math.max(0, right - left),
    height: Math.max(0, bottom - top),
  };
}

export function computePopoverLayout(
  target: RectBox | null,
  viewport: ViewportSize,
  popoverSize: PopoverSize,
  margin = 16
): PopoverLayout {
  if (!target || target.width <= 0 || target.height <= 0) {
    return {
      top: Math.max(margin, (viewport.height - popoverSize.height) / 2),
      left: Math.max(margin, (viewport.width - popoverSize.width) / 2),
      placement: "center",
    };
  }

  const gap = 12;
  const spaceBelow = viewport.height - (target.top + target.height);
  const spaceAbove = target.top;
  const preferBottom =
    spaceBelow >= popoverSize.height + margin || spaceBelow >= spaceAbove;

  const rawTop = preferBottom
    ? target.top + target.height + gap
    : target.top - popoverSize.height - gap;

  const maxTop = Math.max(margin, viewport.height - popoverSize.height - margin);
  const clampedTop = Math.min(Math.max(margin, rawTop), maxTop);

  const centeredLeft = target.left + target.width / 2 - popoverSize.width / 2;
  const maxLeft = Math.max(margin, viewport.width - popoverSize.width - margin);
  const clampedLeft = Math.min(Math.max(margin, centeredLeft), maxLeft);

  return {
    top: clampedTop,
    left: clampedLeft,
    placement: preferBottom ? "bottom" : "top",
  };
}
