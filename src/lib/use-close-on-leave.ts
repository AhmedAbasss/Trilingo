import { usePathname } from "next/navigation";
import { useEffectEvent, useLayoutEffect } from "react";

/**
 * Closes a menu, drawer or dialog when its page is left.
 *
 * Next keeps layouts and visited pages alive (`<Activity>`), so without this an
 * overlay would still be open after the browser's Back button, with the page
 * underneath locked, or would reappear on returning.
 */
export function useCloseOnLeave(close: () => void) {
  const pathname = usePathname();
  const onLeave = useEffectEvent(close);

  // The cleanup runs when the path changes and when the page is hidden.
  useLayoutEffect(() => () => onLeave(), [pathname]);
}
