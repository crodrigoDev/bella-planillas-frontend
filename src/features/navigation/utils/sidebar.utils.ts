import { canAccessRoute } from "@/features/auth/config/routeAccess.config";
import type { AuthRol } from "@/features/auth/types/auth.types";
import type { SidebarItem } from "@/features/navigation/types/navigation.types";

/**
 * Conserva los enlaces permitidos, quita los grupos vacíos y convierte en
 * enlace directo los grupos que quedan con una sola opción
 */
export function filterSidebarItems(
  items: readonly SidebarItem[],
  role: AuthRol,
): SidebarItem[] {
  return items.flatMap((item): SidebarItem[] => {
    if (item.type === "link") {
      return canAccessRoute(item.to, role) ? [item] : [];
    }

    const visibleItems = item.items.filter((link) =>
      canAccessRoute(link.to, role),
    );

    if (visibleItems.length === 0) return [];
    if (visibleItems.length === 1) {
      return [{ type: "link", ...visibleItems[0] }];
    }

    return [{ ...item, items: visibleItems }];
  });
}
