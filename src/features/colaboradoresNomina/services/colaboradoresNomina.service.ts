import { protectedHttpClient } from "@/lib/api/protectedHttpClient";
import type { PaginationApiResponse } from "@/lib/api/types/api.types";
import type {
  ColaboradorNomina,
  ColaboradoresNominaFilters,
  ColaboradoresNominaPage,
} from "../types/colaboradoresNomina.types";

/**
 * Consultas de colaboradores disponibles para el rol contador
 */
export const colaboradoresNominaService = {
  /**
   * Lista una página de colaboradores filtrando por texto y estado activo/cesado
   */
  list: async (
    filters: ColaboradoresNominaFilters,
  ): Promise<ColaboradoresNominaPage> => {
    const { search, ...rest } = filters;

    const response = await protectedHttpClient.get<
      PaginationApiResponse<ColaboradorNomina>
    >("/rrhh/empleado", {
      params: { ...rest, search: search || undefined },
    });

    const { total, page, limit, totalPages } = response.data.meta;

    return {
      items: response.data.data,
      pagination: { total, page, limit, totalPages },
    };
  },
};
