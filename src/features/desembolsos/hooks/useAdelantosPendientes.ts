import { useQuery } from "@tanstack/react-query";

import { ROOT_KEYS } from "@/lib/queryKeys.config";
import { desembolsosService } from "../services/desembolsos.service";

/**
 * Claves de caché de la feature desembolsos
 */
export const desembolsosKey = {
  all: ROOT_KEYS.desembolsos,
  pendientes: () => [...ROOT_KEYS.desembolsos, "pendientes"] as const,
};

/**
 * Obtiene los adelantos de sueldo aprobados que faltan entregar
 */
export function useAdelantosPendientes() {
  return useQuery({
    queryKey: desembolsosKey.pendientes(),
    queryFn: () => desembolsosService.listarPendientes(),
  });
}
