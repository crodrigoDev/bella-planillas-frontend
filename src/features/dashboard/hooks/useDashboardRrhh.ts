import { keepPreviousData, useQuery } from "@tanstack/react-query";

import { ROOT_KEYS } from "@/lib/queryKeys.config";
import { dashboardService } from "../services/dashboard.service";

/**
 * Claves de caché del dashboard de Recursos Humanos
 */
export const dashboardKey = {
  all: ROOT_KEYS.dashboard,
  rrhh: (periodo: string) => ["dashboard", "rrhh", periodo] as const,
  asistenciaSemana: (periodo: string, semana: string | undefined) =>
    [...ROOT_KEYS.dashboard, "rrhh", periodo, "semana", semana] as const,
};

/**
 * Obtiene el resumen del dashboard de Recursos Humanos para el periodo indicado
 *
 * @param periodo - Mes en formato YYYY-MM
 *
 * @remarks
 * Mantiene los datos del mes anterior visibles mientras carga el nuevo mes.
 */
export function useDashboardRrhh(periodo: string) {
  return useQuery({
    queryKey: dashboardKey.rrhh(periodo),
    queryFn: () => dashboardService.getRrhh(periodo),
    placeholderData: keepPreviousData,
  });
}

/** Obtiene la asistencia de una semana elegida del periodo */
export function useAsistenciaSemanaRrhh(
  periodo: string,
  semana: string | undefined,
) {
  return useQuery({
    queryKey: dashboardKey.asistenciaSemana(periodo, semana),
    queryFn: () => dashboardService.getRrhh(periodo, semana),
    enabled: semana !== undefined,
    placeholderData: keepPreviousData,
    select: (data) => data.asistencia_semana,
  });
}
