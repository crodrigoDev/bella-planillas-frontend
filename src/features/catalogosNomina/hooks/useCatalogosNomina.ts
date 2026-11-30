import { keepPreviousData, useQuery } from "@tanstack/react-query";

import { catalogosNominaService } from "../services/catalogosNomina.service";
import type { ComisionesAfpFilters } from "../types/catalogosNomina.types";

const CATALOGO_STALE_TIME = 30 * 60_000;

/** Claves de caché para los catálogos de AFP y bancos */
export const catalogosNominaKey = {
  all: ["catalogos-nomina"] as const,
  afpTipos: () => ["catalogos-nomina", "afp-tipos"] as const,
  comisiones: (filters: ComisionesAfpFilters) =>
    ["catalogos-nomina", "comisiones", filters] as const,
  bancos: () => ["catalogos-nomina", "bancos"] as const,
};

/**
 * Obtiene la lista de AFP para filtrar la tabla de comisiones
 */
export function useAfpTiposCatalogo(enabled = true) {
  return useQuery({
    queryKey: catalogosNominaKey.afpTipos(),
    queryFn: () => catalogosNominaService.listAfpTipos(),
    staleTime: CATALOGO_STALE_TIME,
    enabled,
  });
}

/**
 * Obtiene una página de comisiones de AFP por periodo
 *
 * @remarks
 * Conserva visible la página anterior mientras llega la siguiente.
 */
export function useComisionesAfp(
  filters: ComisionesAfpFilters,
  enabled = true,
) {
  return useQuery({
    queryKey: catalogosNominaKey.comisiones(filters),
    queryFn: () => catalogosNominaService.listComisiones(filters),
    placeholderData: keepPreviousData,
    enabled,
  });
}

/**
 * Obtiene la lista completa de bancos disponibles para el abono de sueldos
 */
export function useBancosNomina(enabled = true) {
  return useQuery({
    queryKey: catalogosNominaKey.bancos(),
    queryFn: () => catalogosNominaService.listBancos(),
    staleTime: CATALOGO_STALE_TIME,
    enabled,
  });
}
