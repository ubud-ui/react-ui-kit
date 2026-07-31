import { CheckIcon, XMarkIcon } from "@heroicons/react/24/outline";
import { useEffect, useState } from "react";
import { Toaster as Sonner } from "sonner";

type ToasterProps = React.ComponentProps<typeof Sonner>;

// Toast status icons: bold white glyph on a filled colored circle with a
// soft matching glow — reads instantly on the neutral toast background.
// Icon-to-text spacing is handled globally in src/styles/index.css by
// resizing sonner's fixed 16px [data-icon] wrapper, which margins here
// cannot influence.
const toastIconBadge = "flex size-5 shrink-0 items-center justify-center rounded-full ring-4";
const toastIcons: ToasterProps["icons"] = {
  success: (
    <span className={`${toastIconBadge} bg-emerald-500 ring-emerald-500/15`}>
      <CheckIcon className="size-3 stroke-[3.5] text-white" />
    </span>
  ),
  error: (
    <span className={`${toastIconBadge} bg-red-500 ring-red-500/15`}>
      <XMarkIcon className="size-3 stroke-[3.5] text-white" />
    </span>
  ),
  warning: (
    <span className={`${toastIconBadge} bg-amber-500 ring-amber-500/15`}>
      <span className="text-[11px] font-black leading-none text-white">!</span>
    </span>
  ),
  info: (
    <span className={`${toastIconBadge} bg-blue-500 ring-blue-500/15`}>
      <span className="text-[10px] font-black leading-none text-white">i</span>
    </span>
  ),
};

// Ikuti class `dark` di <html> (preset ui-kit darkMode: "class") supaya toast
// selalu sinkron dengan mode aktif — bekerja dengan useThemeMode maupun theme
// manager milik consumer app, tanpa perlu prop theme manual.
const useResolvedThemeClass = (): "light" | "dark" => {
  const [isDark, setIsDark] = useState(() => typeof document !== "undefined" && document.documentElement.classList.contains("dark"));

  useEffect(() => {
    const observer = new MutationObserver(() => setIsDark(document.documentElement.classList.contains("dark")));
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
    return () => observer.disconnect();
  }, []);

  return isDark ? "dark" : "light";
};

/**
 * Standard toaster ui-kit: bottom-right, stackable (expands on hover), max 4
 * visible, auto-dismiss 4 detik, close button, dan badge icon berwarna per
 * status. Surface sengaja netral — status disampaikan lewat badge icon-nya,
 * bukan tint seluruh toast. Semua default bisa di-override via props.
 */
const Toaster = ({ ...props }: ToasterProps) => {
  const resolvedTheme = useResolvedThemeClass();

  return (
    <Sonner
      className="toaster group"
      theme={resolvedTheme}
      position="bottom-right"
      closeButton
      visibleToasts={4}
      duration={4000}
      icons={toastIcons}
      toastOptions={{
        classNames: {
          toast:
            "group toast group-[.toaster]:bg-background group-[.toaster]:text-foreground group-[.toaster]:border-border group-[.toaster]:shadow-lg",
          description: "group-[.toast]:text-gray-500",
          actionButton: "group-[.toast]:bg-primary group-[.toast]:text-primary-foreground",
          cancelButton: "group-[.toast]:bg-muted group-[.toast]:text-muted-foreground",
        },
      }}
      {...props}
    />
  );
};

export { Toaster };
