import type { ComponentType, ElementType, ReactNode } from "react";
import type { ThemeModeControl } from "@/libs/hooks/use-theme-mode";

/** Icon menu bergaya heroicons/lucide: component yang menerima className. */
export type SidebarTemplateIcon = ComponentType<{ className?: string }>;

export type SidebarTemplateMenuItem = {
  id: string;
  title: string;
  /** Deskripsi singkat yang tampil di tooltip rail navigasi. */
  tooltip?: string;
  icon?: SidebarTemplateIcon;
  /** Route internal aplikasi (dipakai juga untuk penentuan active state). */
  path?: string;
  /** URL eksternal; dirender sebagai <a target="_blank">. */
  external?: string;
  /** "collapsible" = punya sub-menu yang bisa dibuka-tutup. Default: "normal". */
  type?: "normal" | "collapsible";
  /** Label section untuk mengelompokkan item di panel sidebar. */
  section?: string;
  /** Prefix path untuk active-matching (mis. detail page /users/:id tetap aktif di /users). */
  group?: string;
  children?: SidebarTemplateMenuItem[];
  /**
   * Kontrol visibilitas berbasis role/permission dari consumer app.
   * boolean langsung atau lazy function; default: true (tampil).
   */
  canAccess?: boolean | (() => boolean);
};

export type SidebarTemplateUser = {
  name?: string;
  email?: string;
  avatarUrl?: string;
};

export type SidebarTemplateUserMenuItem = {
  id: string;
  label: string;
  icon?: SidebarTemplateIcon;
  onClick?: () => void;
  /** Styling merah untuk aksi berbahaya (mis. hapus akun). */
  destructive?: boolean;
};

export type SidebarTemplateApp = {
  id: string;
  name: string;
  description?: string;
  /** Logo custom (ReactNode); prioritas di atas logoSrc. */
  logo?: ReactNode;
  logoSrc?: string;
  /** URL absolut app lain; item non-current tanpa url disembunyikan. */
  url?: string;
  /**
   * Navigasi internal SPA (mis. pindah app dalam satu aplikasi multi-module).
   * Diprioritaskan di atas `url`; dirender lewat komponen `link` consumer.
   */
  onClick?: () => void;
  isCurrent?: boolean;
};

/**
 * Komponen link dari router consumer (mis. Link react-router yang menerima
 * prop `to`). Jika tidak diisi, template fallback ke <a href>.
 */
export type SidebarTemplateLinkComponent = ElementType;

export type SidebarTemplateThemeControl = ThemeModeControl;

/** Cek visibilitas item menu berdasar canAccess (boolean/lazy fn). */
export const canAccessMenuItem = (item: SidebarTemplateMenuItem): boolean => {
  if (item.canAccess === undefined) return true;
  return typeof item.canAccess === "function" ? item.canAccess() : item.canAccess;
};
