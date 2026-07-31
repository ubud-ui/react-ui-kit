import * as React from "react";

const DESKTOP_BREAKPOINT = 1024;

export function useisDesktop() {
  const [isDesktop, setisDesktop] = React.useState<boolean | undefined>(undefined);

  React.useEffect(() => {
    const mql = window.matchMedia(`(max-width: ${DESKTOP_BREAKPOINT - 1}px)`);
    const onChange = () => {
      setisDesktop(window.innerWidth < DESKTOP_BREAKPOINT);
    };
    mql.addEventListener("change", onChange);
    setisDesktop(window.innerWidth < DESKTOP_BREAKPOINT);
    return () => mql.removeEventListener("change", onChange);
  }, []);

  return !!isDesktop;
}
