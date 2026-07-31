import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarTrigger,
  useSidebar,
} from "@/components/shadcn";
import { ChevronDownIcon, TableCellsIcon } from "@heroicons/react/24/outline";
import { PropsWithChildren, ReactNode, useState } from "react";
import { Breadcrumb, BreadcrumbsType } from "../breadcrumb";

const TemplateContent = ({ children, breadcrumbs }: PropsWithChildren & { breadcrumbs?: BreadcrumbsType[] }) => {
  const sidebar = useSidebar();

  return (
    <div
      style={{
        width: sidebar.isMobile
          ? "100%"
          : sidebar.state === "expanded"
            ? "calc(100% - var(--sidebar-width))"
            : "calc(100% - var(--sidebar-width-icon))",
      }}
    >
      <nav className="fixed z-50 top-0 bg-white w-full border-b border-grey-200 h-16">
        <div className="h-16 px-3 sm:px-6 overflow-hidden flex items-center">
          <div className="flex items-center space-x-2 py-2">
            <SidebarTrigger />
            {breadcrumbs && breadcrumbs.length > 0 ? <Breadcrumb breadcrumbs={breadcrumbs} /> : null}
          </div>
        </div>
      </nav>

      <div className="pt-[64px]">{children}</div>
    </div>
  );
};

export type AppTemplateMenus = {
  title: string;
  collapsible?: boolean;
  navs: {
    title: string;
    url: string;
    link: any;
    icon?: any;
    isActive: boolean;
  }[];
};

export const AppTemplate = ({
  title,
  logo,
  menus,
  children,
  breadcrumbs,
  footerChildren,
}: {
  title: string;
  logo?: string;
  menus: AppTemplateMenus[];
  footerChildren?: ReactNode;
  breadcrumbs?: BreadcrumbsType[];
} & PropsWithChildren) => {
  const [isSidebarOpen, setSidebarOpen] = useState(true);

  const isAnyNavsIsActive = (menu: AppTemplateMenus) => {
    if (menu.navs && menu.navs.length > 0) {
      return menu.navs.some((it) => !!it.isActive);
    }

    return false;
  };

  return (
    <>
      <SidebarProvider
        open={isSidebarOpen}
        onOpenChange={(val: any) => {
          setSidebarOpen(val);
        }}
      >
        <Sidebar collapsible="icon" className="bg-white">
          <SidebarHeader>
            <SidebarMenu>
              <SidebarMenuItem>
                <SidebarMenuButton asChild size="lg">
                  <a href={"/"}>
                    {logo && <img src={logo} alt="App Sidebar" className="ml-1 h-8 object-contain flex-none mr-1" />}
                    <span className="font-semibold text-2xl">{title}</span>
                  </a>
                </SidebarMenuButton>
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarHeader>

          <SidebarContent>
            <SidebarGroup>
              <SidebarGroupContent>
                {menus.map((menu) => {
                  if (menu.collapsible) {
                    return (
                      <Collapsible open={isAnyNavsIsActive(menu)} className="group/collapsible mt-1">
                        <CollapsibleTrigger asChild>
                          <SidebarMenuButton>
                            <TableCellsIcon />
                            <span>{menu.title}</span>
                            <ChevronDownIcon className="!size-5 !ml-auto transition-transform group-data-[state=open]/collapsible:rotate-180" />
                          </SidebarMenuButton>
                        </CollapsibleTrigger>
                        <CollapsibleContent className="ml-3.5 pl-1 border-l border-gray-300 hover:bg-none">
                          <SidebarGroupContent>
                            <SidebarMenu>
                              {menu.navs.map((item) => (
                                <SidebarMenuItem key={item.title}>
                                  <SidebarMenuButton asChild isActive={item.isActive}>
                                    <item.link key={item.url} to={item.url} aria-current="page" className={"text-gray-600"}>
                                      {item.icon && <item.icon />}
                                      {item.title}
                                    </item.link>
                                  </SidebarMenuButton>
                                </SidebarMenuItem>
                              ))}
                            </SidebarMenu>
                          </SidebarGroupContent>
                        </CollapsibleContent>
                      </Collapsible>
                    );
                  }
                  return (
                    <SidebarMenu>
                      {menu.navs.map((item) => (
                        <SidebarMenuItem key={item.title}>
                          <SidebarMenuButton isActive={item.isActive} asChild>
                            <item.link key={`${item.url}`} to={`${item.url}`} aria-current="page" className={"text-gray-600"}>
                              {item.icon && <item.icon />}
                              <span>{item.title}</span>
                            </item.link>
                          </SidebarMenuButton>
                        </SidebarMenuItem>
                      ))}
                    </SidebarMenu>
                  );
                })}
              </SidebarGroupContent>
            </SidebarGroup>
          </SidebarContent>

          {footerChildren && (
            <SidebarFooter>
              <SidebarMenu>
                <SidebarMenuItem>{footerChildren}</SidebarMenuItem>
              </SidebarMenu>
            </SidebarFooter>
          )}
        </Sidebar>

        <TemplateContent breadcrumbs={breadcrumbs}>{children}</TemplateContent>
      </SidebarProvider>
    </>
  );
};
