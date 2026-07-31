import { Fragment, type MouseEvent, type ReactNode } from "react";
import {
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
  Breadcrumb as ShadcnBreadcrumb,
} from "@/components/shadcn";
import { cn } from "@/libs/utils";
import { useOptionalNavigation } from "../navigation-provider";

export type BreadcrumbNavItem = {
  label: ReactNode;
  /**
   * Tujuan link (boleh menyertakan query params, mis. "/products?status=active").
   * Item terakhir otomatis dirender sebagai halaman aktif tanpa link.
   */
  href?: string;
  /** Handler custom — diprioritaskan di atas href. */
  onClick?: () => void;
};

type BreadcrumbNavProps = {
  items: BreadcrumbNavItem[];
  /**
   * Integrasi router (mis. react-router: (href) => navigate(href)).
   * Tanpa prop ini, komponen memakai NavigationProvider bila tersedia
   * (navigasi SPA via pushState), atau fallback ke anchor biasa.
   */
  onNavigate?: (href: string) => void;
  className?: string;
};

/**
 * Breadcrumb fully-customable: definisikan sendiri label, link aktif, dan
 * tujuan back per halaman. Kombinasikan dengan useNavigationHistory().previousPath
 * untuk membuat link "kembali" yang mempertahankan query params halaman sebelumnya.
 */
export const BreadcrumbNav = ({ items, onNavigate, className }: BreadcrumbNavProps) => {
  const navigation = useOptionalNavigation();

  const handleClick = (event: MouseEvent<HTMLAnchorElement>, item: BreadcrumbNavItem) => {
    if (item.onClick) {
      event.preventDefault();
      item.onClick();
      return;
    }
    if (!item.href) return;
    if (onNavigate) {
      event.preventDefault();
      onNavigate(item.href);
      return;
    }
    if (navigation) {
      event.preventDefault();
      navigation.push(item.href);
    }
  };

  return (
    <ShadcnBreadcrumb className={cn("flex-none", className)}>
      <BreadcrumbList className="flex-nowrap">
        {items.map((item, index) => {
          const isLast = index === items.length - 1;

          return (
            <Fragment key={index}>
              <BreadcrumbItem>
                {isLast ? (
                  <BreadcrumbPage className="truncate">{item.label}</BreadcrumbPage>
                ) : (
                  <BreadcrumbLink
                    className="flex items-center gap-1.5 truncate transition-colors hover:text-primary"
                    href={item.href ?? "#"}
                    onClick={(event) => handleClick(event, item)}
                  >
                    {item.label}
                  </BreadcrumbLink>
                )}
              </BreadcrumbItem>
              {!isLast && <BreadcrumbSeparator />}
            </Fragment>
          );
        })}
      </BreadcrumbList>
    </ShadcnBreadcrumb>
  );
};
