import { protectedHttpClient } from "@/lib/api/protectedHttpClient";
import type {
  ApiResponse,
  PaginationApiResponse,
} from "@/lib/api/types/api.types";
import { CATALOGO_LIMIT, toOptions } from "@/lib/catalogos.utils";
import type { SelectOption } from "@/lib/types/options.types";
import type {
  AfpTipo,
  BancoNomina,
  ComisionAfp,
  ComisionesAfpFilters,
  ComisionesAfpPage,
} from "../types/catalogosNomina.types";

/**
 * Consultas de catálogos de nómina (AFP, comisiones y bancos)
 */
export const catalogosNominaService = {
  /** Lista los bancos disponibles para el abono de sueldos */
  listBancos: async (): Promise<BancoNomina[]> => {
    const response =
      await protectedHttpClient.get<ApiResponse<BancoNomina[]>>(
        "/nomina/bancos",
      );

    return response.data.data;
  },

  /** Lista las AFP activas como opciones de filtro */
  listAfpTipos: async (): Promise<SelectOption[]> => {
    const response = await protectedHttpClient.get<
      PaginationApiResponse<AfpTipo>
    >("/nomina/afp/tipos", {
      params: { page: 1, limit: CATALOGO_LIMIT },
    });

    return toOptions(response.data.data);
  },

  /** Lista de forma paginada las comisiones de AFP por periodo */
  listComisiones: async (
    filters: ComisionesAfpFilters,
  ): Promise<ComisionesAfpPage> => {
    const response = await protectedHttpClient.get<
      PaginationApiResponse<ComisionAfp>
    >("/nomina/afp/comisiones", {
      params: {
        page: filters.page,
        limit: filters.limit,
        afp_id: filters.afp_id || undefined,
      },
    });

    const { total, page, limit, totalPages } = response.data.meta;

    return {
      items: response.data.data,
      pagination: { total, page, limit, totalPages },
    };
  },
};
