import { Bars3Icon, ChevronDownIcon } from "@heroicons/react/24/outline";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarTrigger,
  Tooltip,
  TooltipContent,
  TooltipTrigger,
  useSidebar,
} from "@/components/shadcn";
import { cn } from "@/libs/utils";
import { useThemeMode } from "@/libs/hooks/use-theme-mode";
import { CSSProperties, PropsWithChildren, ReactNode, useEffect, useState } from "react";
import { AppSwitcher } from "./app-switcher";
import { NavLink } from "./nav-link";
import { ThemeSwitcher } from "./theme-switcher";
import {
  canAccessMenuItem,
  type SidebarTemplateApp,
  type SidebarTemplateLinkComponent,
  type SidebarTemplateMenuItem,
  type SidebarTemplateThemeControl,
  type SidebarTemplateUser,
  type SidebarTemplateUserMenuItem,
} from "./types";
import { SidebarUserMenu } from "./user-menu";

export * from "./types";
export { AppSwitcher } from "./app-switcher";
export { ThemeSwitcher } from "./theme-switcher";
export { SidebarUserMenu } from "./user-menu";

export type SidebarTemplateLabels = {
  /** Judul tooltip tombol pembuka panel navigasi. */
  navigation: string;
  navigationDescription: string;
  appSwitcher: string;
  logout: string;
};

const DEFAULT_LABELS: SidebarTemplateLabels = {
  navigation: "Menu Navigasi",
  navigationDescription: "Buka panel navigasi lengkap",
  appSwitcher: "Aplikasi",
  logout: "Keluar",
};

export type SidebarTemplateProps = PropsWithChildren<{
  /** Nama aplikasi, tampil di header panel sidebar. */
  title: string;
  /** Deskripsi singkat di bawah title (mis. "Penyelenggara magang"). */
  subtitle?: string;
  /** Logo di atas rail; ReactNode agar fully customable (img/svg/component). */
  logo?: ReactNode;
  /** Daftar menu utama (mendukung section, collapsible children, canAccess). */
  menus: SidebarTemplateMenuItem[];
  /** Override icon di rail; default: item `menus` teratas yang punya icon. */
  railMenus?: SidebarTemplateMenuItem[];
  /** Komponen link router consumer (mis. Link react-router). Fallback: <a href>. */
  link?: SidebarTemplateLinkComponent;
  /** Path aktif saat ini (mis. location.pathname) untuk highlight menu. */
  activePath?: string;
  /** Override logic active-state menu bila default match path/group kurang. */
  isMenuItemActive?: (item: SidebarTemplateMenuItem, activePath?: string) => boolean;
  /** Data user login untuk avatar + dropdown; sembunyikan menu user jika kosong. */
  user?: SidebarTemplateUser;
  userMenuItems?: SidebarTemplateUserMenuItem[];
  onLogout?: () => void;
  /** Daftar sister apps untuk app switcher; sembunyikan jika kosong. */
  apps?: SidebarTemplateApp[];
  /**
   * Plug theme manager milik consumer app (theme/resolvedTheme/setTheme).
   * Default: internal useThemeMode (localStorage + class `dark` di <html>).
   */
  themeControl?: SidebarTemplateThemeControl;
  showThemeSwitcher?: boolean;
  themeStorageKey?: string;
  /** Slot kiri topbar (mis. breadcrumb / tombol navigasi back-forward). */
  topbarStart?: ReactNode;
  /** Slot tengah topbar (mis. global search). */
  topbarCenter?: ReactNode;
  /** Slot kanan topbar (mis. badge organisasi / notifikasi). */
  topbarEnd?: ReactNode;
  showTopbar?: boolean;
  labels?: Partial<SidebarTemplateLabels>;
  contentClassName?: string;
  /**
   * Lebar total sidebar saat panel terbuka (rail 4.5rem + panel menu).
   * Default 21.5rem agar label menu tidak terpotong.
   */
  sidebarWidth?: string;
}>;

const RailTooltip = ({ title, description }: { title: string; description?: string }) => (
  <TooltipContent side="right" sideOffset={12} className="rounded-lg px-3 py-2 shadow-xl max-w-56">
    <p className="text-sm font-semibold leading-tight">{title}</p>
    {description && <p className="text-xs text-background/70 mt-0.5">{description}</p>}
  </TooltipContent>
);

type MenuHelpers = {
  link?: SidebarTemplateLinkComponent;
  isActive: (item: SidebarTemplateMenuItem) => boolean;
};

// Rail vertikal: logo, trigger panel, shortcut icon menu, lalu theme switcher
// dan user menu di bawah — meniru standard layout MagangHub.
const MainRail = ({
  logo,
  menus,
  helpers,
  labels,
  themeSwitcher,
  userMenu,
}: {
  logo: ReactNode;
  menus: SidebarTemplateMenuItem[];
  helpers: MenuHelpers;
  labels: SidebarTemplateLabels;
  themeSwitcher?: ReactNode;
  userMenu?: ReactNode;
}) => (
  <div className="bg-body h-screen w-[4.5rem] min-w-[4.5rem] shrink-0 flex flex-col">
    {/* TOP */}
    <div className="shrink-0 flex flex-col items-center justify-center mb-2 pt-5 bg-body z-20">
      {logo}

      <Tooltip>
        <TooltipTrigger asChild>
          <div className="[&:hover_.icon-box]:bg-gray-100 py-2 relative w-full">
            <div className="relative p-1 flex flex-col items-center gap-1 text-center">
              <div className="icon-box rounded-xl relative p-2">
                <Bars3Icon className="size-6 min-w-6" />
              </div>
            </div>

            <SidebarTrigger className="size-6 min-w-6 absolute top-0 left-0 w-full h-full opacity-0" />
          </div>
        </TooltipTrigger>
        <RailTooltip title={labels.navigation} description={labels.navigationDescription} />
      </Tooltip>
    </div>

    {/* MIDDLE SCROLL */}
    <div className="flex-1 min-h-0 overflow-y-auto no-scrollbar">
      {menus.length > 0 && (
        <div className="flex flex-col space-y-4 pb-4 mb-4">
          {menus.map((item) => (
            <Tooltip key={item.id}>
              <TooltipTrigger asChild>
                <div className="[&:hover_.icon-box]:bg-gray-200">
                  <NavLink link={helpers.link} to={item.path} external={item.external} className="flex flex-col items-center gap-1">
                    <div className={cn("rounded-xl p-2 relative icon-box", helpers.isActive(item) ? "bg-gray-200" : "bg-transparent")}>
                      {item.icon && <item.icon className="size-6 min-w-6" />}
                    </div>
                  </NavLink>
                </div>
              </TooltipTrigger>
              <RailTooltip title={item.title} description={item.tooltip} />
            </Tooltip>
          ))}
        </div>
      )}
    </div>

    {/* BOTTOM */}
    <div className="shrink-0 flex flex-col items-center justify-center gap-1 py-3 bg-body z-20">
      {themeSwitcher}
      {userMenu}
    </div>
  </div>
);

// Panel menu lengkap di samping rail: title/subtitle, section bergrup,
// menu collapsible/normal, dan app switcher di bawah.
const SidebarPanel = ({
  title,
  subtitle,
  menus,
  helpers,
  apps,
  appSwitcherLabel,
}: {
  title: string;
  subtitle?: string;
  menus: SidebarTemplateMenuItem[];
  helpers: MenuHelpers;
  apps?: SidebarTemplateApp[];
  appSwitcherLabel: string;
}) => {
  const { open, toggleSidebar, setOpen, isMobile } = useSidebar();
  const [openCollapsibleId, setOpenCollapsibleId] = useState<string>();

  const visibleMenus = menus.filter(canAccessMenuItem);

  // Kelompokkan item berdasar label section, mempertahankan urutan deklarasi
  const groupedMenus = () => {
    const sections: { label?: string; items: SidebarTemplateMenuItem[] }[] = [];
    for (const item of visibleMenus) {
      const last = sections[sections.length - 1];
      if (last && last.label === item.section) {
        last.items.push(item);
      } else {
        sections.push({ label: item.section, items: [item] });
      }
    }
    return sections;
  };

  // Saat panel dibuka, auto-expand collapsible yang memuat menu aktif
  useEffect(() => {
    if (!open && !isMobile) {
      setOpenCollapsibleId(undefined);
      return;
    }

    const selected = visibleMenus
      .filter((item) => item.type === "collapsible")
      .find((item) => item.children?.some((child) => helpers.isActive(child)));

    if (selected) setOpenCollapsibleId(selected.id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  const handleNavigate = () => {
    toggleSidebar();
  };

  const renderChildItem = (child: SidebarTemplateMenuItem, extraClassName?: string) =>
    canAccessMenuItem(child) ? (
      <SidebarMenuItem key={child.id} className={extraClassName}>
        <SidebarMenuButton asChild isActive={helpers.isActive(child)} className="hover:bg-gray-100">
          <NavLink
            link={helpers.link}
            to={child.path}
            external={child.external}
            aria-current="page"
            className="text-gray-600 text-sm whitespace-nowrap"
            onClick={handleNavigate}
          >
            {child.icon && <child.icon className="!size-5 !min-w-5" />}
            {child.title}
          </NavLink>
        </SidebarMenuButton>
      </SidebarMenuItem>
    ) : null;

  const renderMenuItem = (item: SidebarTemplateMenuItem) => (
    <SidebarMenuItem key={item.id}>
      {item.type === "collapsible" && item.children && item.children.length > 0 ? (
        <Collapsible
          open={openCollapsibleId === item.id}
          onOpenChange={(val) => {
            setOpenCollapsibleId(val ? item.id : undefined);
            if (val) setOpen(true);
          }}
          className="group/collapsible mt-1"
        >
          <CollapsibleTrigger asChild>
            <SidebarMenuButton className="hover:bg-white/40" isActive={item.children.some((child) => helpers.isActive(child))}>
              {item.icon && <item.icon className="!size-5 !min-w-5" />}
              <span className="whitespace-nowrap">{item.title}</span>
              <ChevronDownIcon className="!size-5 !ml-auto transition-transform group-data-[state=open]/collapsible:rotate-180" />
            </SidebarMenuButton>
          </CollapsibleTrigger>
          <CollapsibleContent className="ml-5 pt-1 pl-1 border-l border-gray-200 hover:bg-none">
            <SidebarGroupContent>
              <SidebarMenu className="gap-2">{item.children.map((child) => renderChildItem(child, "ml-3"))}</SidebarMenu>
            </SidebarGroupContent>
          </CollapsibleContent>
        </Collapsible>
      ) : item.children && item.children.length > 0 ? (
        <SidebarGroup className="p-0">
          <SidebarGroupLabel className="text-sm text-gray-400 font-medium whitespace-nowrap">{item.title}</SidebarGroupLabel>
          <SidebarContent>
            <SidebarMenu className="gap-1">{item.children.map((child) => renderChildItem(child))}</SidebarMenu>
          </SidebarContent>
        </SidebarGroup>
      ) : (
        <SidebarMenuButton
          isActive={helpers.isActive(item)}
          onClick={() => {
            setOpenCollapsibleId(undefined);
            toggleSidebar();
          }}
          asChild
          className="hover:bg-gray-100 whitespace-nowrap"
        >
          <NavLink link={helpers.link} to={item.path} external={item.external} aria-current="page">
            {item.icon && <item.icon className="!size-5 !min-w-5" />}
            <span className="text-sm">{item.title}</span>
          </NavLink>
        </SidebarMenuButton>
      )}
    </SidebarMenuItem>
  );

  return (
    <div className="flex-1 h-full overflow-x-hidden overflow-y-auto relative flex flex-col justify-between group-data-[collapsible=icon]:hidden">
      <div className="flex flex-col px-6 py-3">
        <h1 className="whitespace-nowrap text-2xl font-bold">{title}</h1>
        {subtitle && <p className="text-gray-500 text-sm whitespace-nowrap">{subtitle}</p>}
      </div>
      <SidebarContent className="flex-1 overflow-y-auto">
        {groupedMenus().map((section, sectionIndex) => (
          <SidebarGroup key={section.label || `section-${sectionIndex}`} className="py-1">
            {section.label && (
              <SidebarGroupLabel className="px-2 text-xs font-semibold uppercase tracking-wider text-gray-400 whitespace-nowrap">
                {section.label}
              </SidebarGroupLabel>
            )}
            <SidebarGroupContent>
              <SidebarMenu className="gap-1">{section.items.map((item) => renderMenuItem(item))}</SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        ))}
      </SidebarContent>
      {apps && apps.length > 0 && (
        <div className="p-4">
          <AppSwitcher apps={apps} label={appSwitcherLabel} />
        </div>
      )}
    </div>
  );
};

// Area konten: card putih rounded dengan topbar tetap (slot start/center/end)
// dan trigger sidebar untuk mobile. Topbar berada DI LUAR scroll container
// supaya scrollbar mulai tepat di bawah topbar — tidak menabrak/tertutup
// header (penting saat class .custom-scrollbar aktif: scrollbar-nya selalu
// terlihat, bukan overlay).
const TemplateContent = ({
  children,
  topbarStart,
  topbarCenter,
  topbarEnd,
  showTopbar,
  contentClassName,
}: PropsWithChildren<{
  topbarStart?: ReactNode;
  topbarCenter?: ReactNode;
  topbarEnd?: ReactNode;
  showTopbar?: boolean;
  contentClassName?: string;
}>) => (
  <div className="flex-1 min-w-0 pr-4 py-4 transition-[padding] duration-200 ease-linear overflow-hidden relative">
    <div
      className={cn(
        "flex w-full flex-col overflow-hidden bg-white rounded-xl border border-gray-200 h-[calc(100vh_-_32px)]",
        contentClassName,
      )}
    >
      {showTopbar && (
        <nav className="z-40 w-full shrink-0 transition-all">
          <div className="border-gray-200 bg-white transition-all border-b">
            <div className="flex items-center justify-between gap-2 h-full px-3 sm:px-4 py-2 min-h-[52px] relative">
              <div className="flex items-center gap-1 min-w-0">{topbarStart}</div>
              {topbarCenter && (
                <div className="md:absolute md:top-[50%] md:left-[50%] md:transform md:translate-x-[-50%] md:translate-y-[-50%] flex items-center gap-2 flex-1 justify-center min-w-0">
                  {topbarCenter}
                </div>
              )}
              <div className="flex items-center gap-2">{topbarEnd}</div>
            </div>
          </div>
        </nav>
      )}
      <div className="min-h-0 flex-1 overflow-y-auto">
        <div className="py-6">{children}</div>
      </div>
    </div>
  </div>
);

/**
 * Template layout standard ber-sidebar (rail icon + panel menu + topbar) yang
 * ready-to-use lintas aplikasi. Semua state berbasis data — user login, menu
 * (termasuk visibilitas per role via canAccess), logo, title, theme, hingga
 * app switcher — dipasok lewat props oleh consumer app.
 */
export const SidebarTemplate = ({
  title,
  subtitle,
  logo,
  menus,
  railMenus,
  link,
  activePath,
  isMenuItemActive,
  user,
  userMenuItems,
  onLogout,
  apps,
  themeControl,
  showThemeSwitcher = true,
  themeStorageKey,
  topbarStart,
  topbarCenter,
  topbarEnd,
  showTopbar = true,
  labels: labelsProp,
  contentClassName,
  sidebarWidth = "21.5rem",
  children,
}: SidebarTemplateProps) => {
  const [isSidebarOpen, setSidebarOpen] = useState(false);
  const labels = { ...DEFAULT_LABELS, ...labelsProp };

  // Internal theme manager dinonaktifkan saat consumer supply control sendiri
  const internalTheme = useThemeMode({ storageKey: themeStorageKey, disabled: !!themeControl });
  const theme = themeControl ?? internalTheme;

  const isActive = (item: SidebarTemplateMenuItem): boolean => {
    if (isMenuItemActive) return isMenuItemActive(item, activePath);
    if (!activePath) return false;
    if (item.group) return activePath === item.group || activePath.startsWith(item.group);
    return item.path ? activePath === item.path : false;
  };

  const helpers: MenuHelpers = { link, isActive };

  const visibleMenus = menus.filter(canAccessMenuItem);
  // Rail default: item teratas yang punya icon (shortcut cepat)
  const railItems = (railMenus ?? visibleMenus).filter((item) => canAccessMenuItem(item) && !!item.icon);

  // Logo default: box inisial title agar template tetap utuh tanpa asset
  const logoNode = logo ?? (
    <span className="flex size-10 items-center justify-center rounded-xl bg-primary-100 text-primary-700 text-lg font-bold">
      {title.charAt(0).toUpperCase()}
    </span>
  );

  return (
    <SidebarProvider open={isSidebarOpen} onOpenChange={setSidebarOpen} style={{ "--sidebar-width": sidebarWidth } as CSSProperties}>
      <MainRail
        logo={logoNode}
        menus={railItems}
        helpers={helpers}
        labels={labels}
        themeSwitcher={showThemeSwitcher ? <ThemeSwitcher control={theme} /> : undefined}
        userMenu={
          user || onLogout ? (
            <SidebarUserMenu user={user} menuItems={userMenuItems} onLogout={onLogout} logoutLabel={labels.logout} />
          ) : undefined
        }
      />
      <Sidebar collapsible="icon" variant="sidebar" className="bg-body border-r-0">
        <div className="flex items-start h-full bg-body">
          <MainRail
            logo={logoNode}
            menus={railItems}
            helpers={helpers}
            labels={labels}
            themeSwitcher={showThemeSwitcher ? <ThemeSwitcher control={theme} /> : undefined}
            userMenu={
              user || onLogout ? (
                <SidebarUserMenu user={user} menuItems={userMenuItems} onLogout={onLogout} logoutLabel={labels.logout} />
              ) : undefined
            }
          />
          <SidebarPanel
            title={title}
            subtitle={subtitle}
            menus={menus}
            helpers={helpers}
            apps={apps}
            appSwitcherLabel={labels.appSwitcher}
          />
        </div>
      </Sidebar>

      <TemplateContent
        topbarStart={topbarStart}
        topbarCenter={topbarCenter}
        topbarEnd={topbarEnd}
        showTopbar={showTopbar}
        contentClassName={contentClassName}
      >
        {children}
      </TemplateContent>
    </SidebarProvider>
  );
};
