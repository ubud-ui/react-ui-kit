import * as React from "react";

const DESKTOP_LARGE_BREAKPOINT = 1300;

export function useIsDesktopLarge() {
  const [isDesktopLarge, setisDesktopLarge] = React.useState<boolean | undefined>(undefined);

  React.useEffect(() => {
    const mql = window.matchMedia(`(max-width: ${DESKTOP_LARGE_BREAKPOINT - 1}px)`);
    const onChange = () => {
      setisDesktopLarge(window.innerWidth < DESKTOP_LARGE_BREAKPOINT);
    };
    mql.addEventListener("change", onChange);
    setisDesktopLarge(window.innerWidth < DESKTOP_LARGE_BREAKPOINT);
    return () => mql.removeEventListener("change", onChange);
  }, []);

  return !!isDesktopLarge;
}
