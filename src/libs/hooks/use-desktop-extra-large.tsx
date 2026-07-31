import * as React from "react";

const DESKTOP_EXTRA_LARGE_BREAKPOINT = 1536;

export function useIsDesktopExtraMobile() {
  const [isDesktopExtraLarge, setisDesktopExtraLarge] = React.useState<boolean | undefined>(undefined);

  React.useEffect(() => {
    const mql = window.matchMedia(`(max-width: ${DESKTOP_EXTRA_LARGE_BREAKPOINT - 1}px)`);
    const onChange = () => {
      setisDesktopExtraLarge(window.innerWidth < DESKTOP_EXTRA_LARGE_BREAKPOINT);
    };
    mql.addEventListener("change", onChange);
    setisDesktopExtraLarge(window.innerWidth < DESKTOP_EXTRA_LARGE_BREAKPOINT);
    return () => mql.removeEventListener("change", onChange);
  }, []);

  return !!isDesktopExtraLarge;
}
