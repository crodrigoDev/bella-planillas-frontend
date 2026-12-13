import { useMutation, useQuery } from "@tanstack/react-query";

import { descargarArchivo } from "@/lib/archivo.utils";
import { derechohabientesService } from "../services/derechohabientes.service";
import type { Sustento } from "../types/derechohabientes.types";

/** Claves de caché de derechohabientes */
export const derechohabientesKey = {
  all: ["derechohabientes"] as const,
  byEmpleado: (empleadoId: string) =>
    ["derechohabientes", "empleado", empleadoId] as const,
  detail: (id: string) => ["derechohabientes", "detalle", id] as const,
};

/** Derechohabientes de un empleado, para la pestaña de la ficha */
export function useDerechohabientesEmpleado(empleadoId: string) {
  return useQuery({
    queryKey: derechohabientesKey.byEmpleado(empleadoId),
    queryFn: () => derechohabientesService.listByEmpleado(empleadoId),
  });
}

/**
 * Un derechohabiente con sus documentos de sustento
 *
 * @remarks
 * El listado no trae los documentos; se piden al abrir el modal de sustentos.
 */
export function useDerechohabienteSustentos(id: string) {
  return useQuery({
    queryKey: derechohabientesKey.detail(id),
    queryFn: () => derechohabientesService.getById(id),
  });
}

/**
 * PDF de un sustento como URL temporal, para mostrarlo en un visor
 *
 * @remarks
 * Usa una clave fuera de `derechohabientesKey.all` para que las mutaciones de
 * la lista no recarguen un PDF abierto, y `gcTime: 0` para liberar la URL al
 * cerrar el visor.
 */
export function useSustentoPdf(id: string) {
  return useQuery({
    queryKey: ["sustento-pdf", id],
    queryFn: async () =>
      URL.createObjectURL(await derechohabientesService.descargarSustento(id)),
    gcTime: 0,
    staleTime: 0,
  });
}

/** Descarga un sustento que no se previsualiza en el navegador (como Word) */
export function useDescargarSustento() {
  return useMutation({
    mutationFn: async (sustento: Sustento) => {
      const blob = await derechohabientesService.descargarSustento(sustento.id);
      descargarArchivo(blob, sustento.nombre_archivo);
    },
  });
}
