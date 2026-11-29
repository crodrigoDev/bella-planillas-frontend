import type { RegistrarDesembolsoDto } from "@jyp/shared-contracts";

import { protectedHttpClient } from "@/lib/api/protectedHttpClient";
import type { ApiResponse } from "@/lib/api/types/api.types";
import type {
  AdelantoPendiente,
  DesembolsoRegistrado,
} from "../types/desembolsos.types";

const BASE_URL = "/nomina/planillas/desembolsos";

/**
 * Operaciones de desembolsos de adelantos que se comunican al backend
 */
export const desembolsosService = {
  /**
   * Lista las solicitudes de adelanto aprobadas que aún no tienen entrega registrada
   */
  listarPendientes: async (): Promise<AdelantoPendiente[]> => {
    const response =
      await protectedHttpClient.get<ApiResponse<AdelantoPendiente[]>>(BASE_URL);

    return response.data.data;
  },

  /**
   * Registra la entrega de un adelanto aprobado e indica en qué mes se descontará
   */
  registrar: async (
    dto: RegistrarDesembolsoDto,
  ): Promise<DesembolsoRegistrado> => {
    const response = await protectedHttpClient.post<
      ApiResponse<DesembolsoRegistrado>
    >(BASE_URL, dto);

    return response.data.data;
  },
};
