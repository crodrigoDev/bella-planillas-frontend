import type { SolicitarExportacionDto } from "@jyp/shared-contracts";
import { isAxiosError } from "axios";

import { leerErrorBlob } from "@/lib/api/apiError.utils";
import { protectedHttpClient } from "@/lib/api/protectedHttpClient";
import type {
  ApiMeta,
  ApiResponse,
  PaginationApiResponse,
} from "@/lib/api/types/api.types";
import { extraerNombreArchivo } from "@/lib/archivo.utils";
import { toTitleCase } from "@/lib/format.utils";
import type {
  ColaboradorBcp,
  Exportacion,
  SolicitudExportacion,
} from "../types/exportaciones.types";
import { sugerirTipoCuentaAbonoBcp } from "../utils/exportaciones.utils";

const BASE_URL = "/integraciones";
const LIMIT_POR_PAGINA = 100;
const CONCURRENCIA_DATOS_PAGO = 4;

interface PlanillaItemRaw {
  empleado_id: string;
  estado: string;
  empleados: {
    nombre: string;
    apellido: string;
  };
}

interface PlanillaMetaRaw extends ApiMeta {
  total: number;
  page: number;
  limit: number;
}

interface EmpleadoListadoRaw {
  id: string;
  nro_documento: string;
}

interface DatoFinancieroBcpRaw {
  banco_sueldo_nombre: string | null;
  tipo_cuenta_sueldo: string;
}

const mapConConcurrencia = async <T, R>(
  items: readonly T[],
  limite: number,
  tarea: (item: T) => Promise<R>,
): Promise<R[]> => {
  const resultados = new Array<R>(items.length);
  let siguienteIndice = 0;

  const ejecutarTrabajador = async () => {
    while (siguienteIndice < items.length) {
      const indice = siguienteIndice;
      siguienteIndice += 1;
      resultados[indice] = await tarea(items[indice]);
    }
  };

  const cantidad = Math.min(limite, items.length);
  await Promise.all(Array.from({ length: cantidad }, ejecutarTrabajador));

  return resultados;
};

const consultarDatoFinancieroBcp = async (
  empleadoId: string,
): Promise<DatoFinancieroBcpRaw | null> => {
  try {
    const response = await protectedHttpClient.get<
      ApiResponse<DatoFinancieroBcpRaw>
    >(`/rrhh/dato-financiero/empleado/${empleadoId}`);

    return response.data.data;
  } catch (error) {
    if (isAxiosError(error) && error.response?.status === 404) return null;
    throw error;
  }
};

/**
 * Operaciones de exportaciones de nómina que se comunican con el API
 */
export const exportacionesService = {
  /**
   * Solicita una nueva exportación mensual para un formato y alcance dados
   */
  solicitar: async (
    dto: SolicitarExportacionDto,
  ): Promise<SolicitudExportacion> => {
    const response = await protectedHttpClient.post<
      ApiResponse<SolicitudExportacion>
    >(`${BASE_URL}/exportaciones`, dto);

    return response.data.data;
  },

  /**
   * Consulta el estado, archivos y resultado de una exportación por su identificador
   */
  consultar: async (id: string): Promise<Exportacion> => {
    const response = await protectedHttpClient.get<ApiResponse<Exportacion>>(
      `${BASE_URL}/trabajos/${id}`,
    );

    return response.data.data;
  },

  /**
   * Descarga uno de los archivos generados de una exportación finalizada
   */
  descargarArchivo: async (
    id: string,
    nombre: string,
  ): Promise<{ blob: Blob; nombre: string }> => {
    try {
      const response = await protectedHttpClient.get<Blob>(
        `${BASE_URL}/trabajos/${id}/archivos/${encodeURIComponent(nombre)}`,
        { responseType: "blob" },
      );

      const disposition = response.headers["content-disposition"] as
        | string
        | undefined;

      return {
        blob: response.data,
        nombre: extraerNombreArchivo(disposition, nombre),
      };
    } catch (error) {
      await leerErrorBlob(error);
      throw error;
    }
  },

  /**
   * Reúne los colaboradores de las planillas validadas o declaradas del mes
   * y precarga el tipo de cuenta sugerido desde sus datos de pago
   */
  listarColaboradoresBcp: async (
    periodo: string,
    empleadoId?: string,
  ): Promise<ColaboradorBcp[]> => {
    const colaboradoresMap = new Map<
      string,
      { empleadoId: string; nombreCompleto: string }
    >();
    let page = 1;

    while (true) {
      const response = await protectedHttpClient.get<
        Omit<PaginationApiResponse<PlanillaItemRaw>, "meta"> & {
          meta: PlanillaMetaRaw;
        }
      >("/nomina/planillas", {
        params: { periodo, page, limit: LIMIT_POR_PAGINA },
      });

      const items = response.data.data;

      for (const item of items) {
        if (item.estado !== "CONGELADO" && item.estado !== "DECLARADO") {
          continue;
        }
        if (empleadoId && item.empleado_id !== empleadoId) {
          continue;
        }

        if (!colaboradoresMap.has(item.empleado_id)) {
          const nombre = `${item.empleados.nombre} ${item.empleados.apellido}`;
          colaboradoresMap.set(item.empleado_id, {
            empleadoId: item.empleado_id,
            nombreCompleto: toTitleCase(nombre),
          });
        }
      }

      if (
        (empleadoId && colaboradoresMap.has(empleadoId)) ||
        items.length === 0 ||
        page * LIMIT_POR_PAGINA >= response.data.meta.total
      ) {
        break;
      }

      page += 1;
    }

    const base = Array.from(colaboradoresMap.values());
    if (base.length === 0) return [];

    const colaboradores = await mapConConcurrencia(
      base,
      CONCURRENCIA_DATOS_PAGO,
      async (item): Promise<ColaboradorBcp> => {
        const datos = await consultarDatoFinancieroBcp(item.empleadoId);

        if (!datos) {
          return {
            empleadoId: item.empleadoId,
            nombreCompleto: item.nombreCompleto,
            nroDocumento: null,
            bancoNombre: null,
            tieneDatosPago: false,
            tipoSugerido: "",
          };
        }

        return {
          empleadoId: item.empleadoId,
          nombreCompleto: item.nombreCompleto,
          nroDocumento: null,
          bancoNombre: datos.banco_sueldo_nombre,
          tieneDatosPago: true,
          tipoSugerido: sugerirTipoCuentaAbonoBcp(
            datos.banco_sueldo_nombre,
            datos.tipo_cuenta_sueldo,
          ),
        };
      },
    );

    return colaboradores.sort((a, b) =>
      a.nombreCompleto.localeCompare(b.nombreCompleto, "es"),
    );
  },

  /**
   * Reúne el número de documento de los empleados indexado por su identificador
   */
  listarDocumentosBcp: async (): Promise<Record<string, string>> => {
    const documentos: Record<string, string> = {};
    let page = 1;

    while (true) {
      const response = await protectedHttpClient.get<
        PaginationApiResponse<EmpleadoListadoRaw>
      >("/rrhh/empleado", {
        params: { page, limit: LIMIT_POR_PAGINA },
      });

      const items = response.data.data;
      for (const item of items) {
        documentos[item.id] = item.nro_documento;
      }

      const total = response.data.meta.total;
      if (items.length === 0 || page * LIMIT_POR_PAGINA >= total) {
        break;
      }

      page += 1;
    }

    return documentos;
  },
};
