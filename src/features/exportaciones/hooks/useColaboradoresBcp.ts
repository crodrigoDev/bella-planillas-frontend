import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";

import { exportacionesService } from "../services/exportaciones.service";
import { exportacionesKey } from "./useExportaciones";

const DOCUMENTOS_STALE_TIME_MS = 5 * 60 * 1000;

interface UseColaboradoresBcpParams {
  periodo: string;
  empleadoId?: string;
  enabled: boolean;
}

/**
 * Carga los colaboradores con planilla validada o declarada en el mes y su
 * banco de abono en memoria (sin guardar en el navegador), combinando el número
 * de documento desde una consulta cacheada aparte
 */
export function useColaboradoresBcp({
  periodo,
  empleadoId,
  enabled,
}: UseColaboradoresBcpParams) {
  const colaboradoresQuery = useQuery({
    queryKey: [
      ...exportacionesKey.all,
      "bcp-colaboradores",
      periodo,
      empleadoId ?? null,
    ],
    queryFn: () => exportacionesService.listarColaboradoresBcp(periodo, empleadoId),
    enabled,
    gcTime: 0,
    staleTime: 0,
  });

  const documentosQuery = useQuery({
    queryKey: [...exportacionesKey.all, "bcp-documentos"],
    queryFn: exportacionesService.listarDocumentosBcp,
    enabled,
    staleTime: DOCUMENTOS_STALE_TIME_MS,
  });

  const data = useMemo(() => {
    if (!colaboradoresQuery.data) return undefined;
    const documentos = documentosQuery.data;
    if (!documentos) return colaboradoresQuery.data;

    return colaboradoresQuery.data.map((item) => ({
      ...item,
      nroDocumento: documentos[item.empleadoId] ?? null,
    }));
  }, [colaboradoresQuery.data, documentosQuery.data]);

  return {
    ...colaboradoresQuery,
    data,
  };
}
