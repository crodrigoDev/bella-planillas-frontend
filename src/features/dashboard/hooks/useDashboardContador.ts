import { keepPreviousData, useQuery } from "@tanstack/react-query";

import { ROOT_KEYS } from "@/lib/queryKeys.config";
import { dashboardService } from "../services/dashboard.service";

/**
 * Claves de caché del dashboard del contador
 */
export const dashboardContadorKey = {
  all: ROOT_KEYS.dashboard,
  periodo: (periodo: string) =>
    [...ROOT_KEYS.dashboard, "contador", periodo] as const,
};

/**
 * Obtiene el resumen de nómina del dashboard del contador para el periodo indicado
 *
 * @param periodo - Mes en formato YYYY-MM
 *
 * @remarks
 * Mantiene los datos del mes anterior visibles mientras carga el nuevo mes.
 */
export function useDashboardContador(periodo: string) {
  return useQuery({
    queryKey: dashboardContadorKey.periodo(periodo),
    queryFn: () => dashboardService.getContador(periodo),
    placeholderData: keepPreviousData,
  });
}

