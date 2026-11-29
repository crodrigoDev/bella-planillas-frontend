import { usePaginacionUrl } from "@/hooks/usePaginacionUrl";
import { parseBoolean } from "@/lib/urlParams.utils";
import type { ColaboradoresNominaFilters } from "../types/colaboradoresNomina.types";

/**
 * Lee y actualiza en la URL los filtros de búsqueda y estado para colaboradores de nómina
 */
export function useColaboradoresNominaFilters() {
  const { searchParams, page, limit, updateParams, setPage, setLimit } =
    usePaginacionUrl();

  const filters: ColaboradoresNominaFilters = {
    page,
    limit,
    search: searchParams.get("search") || undefined,
    activo: parseBoolean(searchParams.get("activo")),
  };

  const hasActiveFilters =
    filters.search !== undefined || filters.activo !== undefined;

  const setSearch = (search: string) => {
    updateParams({ search: search.trim() || undefined, page: undefined });
  };

  const setActivo = (activo: string | undefined) => {
    updateParams({ activo, page: undefined });
  };

  const clearFilters = () => {
    updateParams({
      search: undefined,
      activo: undefined,
      page: undefined,
    });
  };

  return {
    filters,
    hasActiveFilters,
    setPage,
    setLimit,
    setSearch,
    setActivo,
    clearFilters,
  };
}
