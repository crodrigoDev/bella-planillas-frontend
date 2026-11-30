import { usePaginacionUrl } from "@/hooks/usePaginacionUrl";
import { applyParamChanges, parseUuid } from "@/lib/urlParams.utils";
import type {
  ComisionesAfpFilters,
  VistaCatalogosNomina,
} from "../types/catalogosNomina.types";

/**
 * Lee y actualiza en la URL la pestaña activa y los filtros de AFP y bancos
 */
export function useCatalogosNominaFilters() {
  const { searchParams, page, limit, updateParams, setPage, setLimit } =
    usePaginacionUrl();

  const vista: VistaCatalogosNomina =
    searchParams.get("vista") === "bancos" ? "bancos" : "comisiones";
  const afpId = parseUuid(searchParams.get("afp_id"));

  const filters: ComisionesAfpFilters = {
    page,
    limit,
    afp_id: afpId,
  };

  const hasActiveFilters = afpId !== undefined;

  const setAfpId = (nextAfpId: string | undefined) => {
    updateParams({
      afp_id: nextAfpId,
      page: undefined,
    });
  };

  const clearFilters = () => {
    updateParams({
      afp_id: undefined,
      page: undefined,
    });
  };

  const getTabUrl = (nextVista: VistaCatalogosNomina): string => {
    const query =
      nextVista === "bancos"
        ? applyParamChanges(searchParams, {
            vista: "bancos",
            afp_id: undefined,
            page: undefined,
            limit: undefined,
          }).toString()
        : applyParamChanges(searchParams, { vista: undefined }).toString();

    return query ? `?${query}` : "?";
  };

  return {
    vista,
    filters,
    hasActiveFilters,
    setPage,
    setLimit,
    setAfpId,
    clearFilters,
    getTabUrl,
  };
}
