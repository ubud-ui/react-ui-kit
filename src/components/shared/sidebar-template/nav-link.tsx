import type { AnchorHTMLAttributes, ReactNode } from "react";
import type { SidebarTemplateLinkComponent } from "./types";

type NavLinkProps = {
  link?: SidebarTemplateLinkComponent;
  to?: string;
  external?: string;
  children?: ReactNode;
} & Omit<AnchorHTMLAttributes<HTMLAnchorElement>, "href">;

/**
 * Link adapter: pakai komponen router consumer (prop `to`) bila tersedia,
 * <a target="_blank"> untuk URL eksternal, atau fallback <a href>.
 */
export const NavLink = ({ link: Link, to, external, children, ...props }: NavLinkProps) => {
  if (external) {
    return (
      <a href={external} target="_blank" rel="noopener noreferrer" {...props}>
        {children}
      </a>
    );
  }

  if (Link) {
    return (
      <Link to={to || "/"} {...props}>
        {children}
      </Link>
    );
  }

  return (
    <a href={to || "#"} {...props}>
      {children}
    </a>
  );
};
