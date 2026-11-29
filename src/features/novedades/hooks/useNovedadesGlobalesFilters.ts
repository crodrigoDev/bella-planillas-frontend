import { usePaginacionUrl } from "@/hooks/usePaginacionUrl";
import { getPeriodoActual, parsePeriodo } from "@/lib/periodo.utils";
import { parseUuid } from "@/lib/urlParams.utils";
import type {
  EstadoNovedad,
  NovedadesGlobalesFilters,
} from "../types/novedades.types";

const ESTADOS_VALIDOS: readonly EstadoNovedad[] = [
  "PENDIENTE",
  "APROBADO",
  "RECHAZADO",
  "ANULADO",
];

const parseEstadoNovedad = (
  value: string | null,
): EstadoNovedad | undefined =>
  value && ESTADOS_VALIDOS.includes(value as EstadoNovedad)
    ? (value as EstadoNovedad)
    : undefined;

/**
 * Lee y actualiza los filtros del listado global de novedades en la URL
 */
export function useNovedadesGlobalesFilters() {
  const { searchParams, page, limit, updateParams, setPage, setLimit } =
    usePaginacionUrl();

  const periodo = parsePeriodo(searchParams.get("periodo")) ?? getPeriodoActual();
  const empleadoId = parseUuid(searchParams.get("empleado_id"));
  const empleadoNombre = empleadoId
    ? searchParams.get("empleado")?.trim() || undefined
    : undefined;
  const estado = parseEstadoNovedad(searchParams.get("estado"));

  const filters: NovedadesGlobalesFilters = {
    periodo,
    empleado_id: empleadoId,
    estado,
    page,
    limit,
  };

  const hasActiveFilters = estado !== undefined;

  const setPeriodo = (nextPeriodo: string) => {
    updateParams({
      periodo: nextPeriodo === getPeriodoActual() ? undefined : nextPeriodo,
      page: undefined,
    });
  };

  const setEstado = (nextEstado: string | undefined) => {
    updateParams({
      estado: nextEstado,
      page: undefined,
    });
  };

  const setEmpleado = (id: string | undefined, nombre?: string) => {
    updateParams({
      empleado_id: id,
      empleado: id ? nombre || undefined : undefined,
      ...(id && { estado: undefined }),
      page: undefined,
    });
  };

  const clearFilters = () => {
    updateParams({
      estado: undefined,
      page: undefined,
    });
  };

  return {
    filters,
    periodo,
    empleadoId,
    empleadoNombre,
    hasActiveFilters,
    setPeriodo,
    setEstado,
    setEmpleado,
    setPage,
    setLimit,
    clearFilters,
  };
}
