import { keepPreviousData, useQuery } from "@tanstack/react-query";

import { dashboardService } from "../services/dashboard.service";

/**
 * Claves de caché del dashboard del contador
 */
export const dashboardContadorKey = {
  periodo: (periodo: string) => ["dashboard", "contador", periodo] as const,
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