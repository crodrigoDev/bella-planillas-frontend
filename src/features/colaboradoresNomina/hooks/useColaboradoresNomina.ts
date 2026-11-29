import { keepPreviousData, useQuery } from "@tanstack/react-query";

import { ROOT_KEYS } from "@/lib/queryKeys.config";
import { colaboradoresNominaService } from "../services/colaboradoresNomina.service";
import type { ColaboradoresNominaFilters } from "../types/colaboradoresNomina.types";

/** Claves de caché para el listado de colaboradores de nómina */
export const colaboradoresNominaKey = {
  all: ROOT_KEYS.empleados,
  list: (filters: ColaboradoresNominaFilters) =>
    [...ROOT_KEYS.empleados, "nomina-list", filters] as const,
};

/**
 * Obtiene una página de colaboradores para consulta de nómina
 *
 * @remarks
 * Conserva visible la página anterior mientras llega la siguiente.
 */
export function useColaboradoresNomina(filters: ColaboradoresNominaFilters) {
  return useQuery({
    queryKey: colaboradoresNominaKey.list(filters),
    queryFn: () => colaboradoresNominaService.list(filters),
    placeholderData: keepPreviousData,
  });
}
