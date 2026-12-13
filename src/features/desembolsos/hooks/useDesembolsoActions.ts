import type { RegistrarDesembolsoDto } from "@jyp/shared-contracts";

import { useMutationConAviso } from "@/hooks/useMutationConAviso";
import { desembolsosService } from "../services/desembolsos.service";
import { desembolsosKey } from "./useAdelantosPendientes";

/**
 * Registra el desembolso de un adelanto aprobado, avisa y actualiza la lista
 */
export function useRegistrarDesembolso() {
  return useMutationConAviso({
    mutationFn: (dto: RegistrarDesembolsoDto) =>
      desembolsosService.registrar(dto),
    successMessage: "La entrega del adelanto se registró correctamente.",
    invalidate: [desembolsosKey.all],
  });
}
