import { ArrowRightStartOnRectangleIcon } from "@heroicons/react/24/outline";
import {
  Avatar,
  AvatarFallback,
  AvatarImage,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/shadcn";
import type { SidebarTemplateUser, SidebarTemplateUserMenuItem } from "./types";

type SidebarUserMenuProps = {
  user?: SidebarTemplateUser;
  /** Item menu tambahan (mis. Pengaturan, Profil) di atas tombol logout. */
  menuItems?: SidebarTemplateUserMenuItem[];
  onLogout?: () => void;
  logoutLabel?: string;
};

/**
 * Avatar user di rail bawah dengan dropdown berisi identitas, item custom
 * dari consumer app, dan aksi logout.
 */
export const SidebarUserMenu = ({ user, menuItems = [], onLogout, logoutLabel = "Keluar" }: SidebarUserMenuProps) => {
  const initials =
    user?.name
      ?.split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2) || "U";

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button className="flex items-center justify-center gap-3 w-full rounded-lg hover:bg-gray-100 p-2 transition-colors">
          <Avatar className="h-9 w-9">
            {user?.avatarUrl && <AvatarImage src={user.avatarUrl} alt={user?.name || "User"} />}
            <AvatarFallback className="bg-primary-100 text-primary-700 text-sm font-medium">{initials}</AvatarFallback>
          </Avatar>
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" side="right" className="w-56">
        <DropdownMenuLabel className="font-normal">
          <div className="flex flex-col space-y-1">
            <p className="text-base font-medium">{user?.name || "User"}</p>
            <p className="text-sm text-gray-500">{user?.email || ""}</p>
          </div>
        </DropdownMenuLabel>
        {(menuItems.length > 0 || onLogout) && <DropdownMenuSeparator />}
        {menuItems.map((item) => (
          <DropdownMenuItem
            key={item.id}
            onClick={item.onClick}
            className={item.destructive ? "text-red-600 focus:text-red-600 cursor-pointer" : "cursor-pointer"}
          >
            {item.icon && <item.icon className="h-4 w-4 mr-2" />}
            {item.label}
          </DropdownMenuItem>
        ))}
        {onLogout && (
          <DropdownMenuItem onClick={onLogout} className="text-red-600 focus:text-red-600 cursor-pointer">
            <ArrowRightStartOnRectangleIcon className="h-4 w-4 mr-2" />
            {logoutLabel}
          </DropdownMenuItem>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
};
