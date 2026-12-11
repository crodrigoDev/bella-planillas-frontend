import type {
  RegistrarDerechohabienteDto,
  SubirSustentoDerechohabienteDto,
} from "@jyp/shared-contracts";
import { leerErrorBlob } from "@/lib/api/apiError.utils";
import { protectedHttpClient } from "@/lib/api/protectedHttpClient";
import type { ApiResponse } from "@/lib/api/types/api.types";
import type {
  Derechohabiente,
  DerechohabienteConSustentos,
} from "../types/derechohabientes.types";

/**
 * Agrupa las operaciones de derechohabientes que se comunican al backend
 */
export const derechohabientesService = {
  /**
   * Lista los derechohabientes de un empleado, incluidos los quitados
   *
   * @remarks
   * Envía `incluir_inactivos: true`; cada fila incluye `activo` para separar
   * activos y quitados en la ficha.
   */
  listByEmpleado: async (empleadoId: string): Promise<Derechohabiente[]> => {
    const response = await protectedHttpClient.get<
      ApiResponse<Derechohabiente[]>
    >(`/rrhh/derechohabientes/empleado/${empleadoId}`, {
      params: { incluir_inactivos: true },
    });

    return response.data.data;
  },

  /** Obtiene un derechohabiente con sus documentos de sustento */
  getById: async (id: string): Promise<DerechohabienteConSustentos> => {
    const response = await protectedHttpClient.get<
      ApiResponse<DerechohabienteConSustentos>
    >(`/rrhh/derechohabientes/${id}`);

    return response.data.data;
  },

  /**
   * Registra un derechohabiente de un empleado
   *
   * @remarks
   * Si es un hijo menor o estudiante, el backend activa solo la asignación
   * familiar del empleado.
   */
  registrar: async (
    empleadoId: string,
    derechohabiente: Omit<RegistrarDerechohabienteDto, "empleado_id">,
  ): Promise<void> => {
    const dto: RegistrarDerechohabienteDto = {
      ...derechohabiente,
      empleado_id: empleadoId,
    };

    await protectedHttpClient.post("/rrhh/derechohabientes/registrar", dto);
  },

  /** Da de baja a un derechohabiente; deja de aparecer entre los activos */
  desactivar: async (id: string): Promise<void> => {
    await protectedHttpClient.delete(`/rrhh/derechohabientes/${id}/desactivar`);
  },

  /**
   * Reactiva a un derechohabiente quitado
   *
   * @remarks
   * El backend valida que el titular siga activo, que no haya otro familiar
   * activo con el mismo documento y que la edad siga correspondiendo al
   * vínculo. El frontend mantiene el bloqueo previo del botón como ayuda visual.
   */
  reactivar: async (id: string): Promise<void> => {
    await protectedHttpClient.patch(`/rrhh/derechohabientes/${id}/reactivar`);
  },

  /**
   * Descarga el archivo de un sustento
   *
   * @returns El archivo como blob, para mostrarlo en un visor o descargarlo
   *
   * @remarks
   * Va por axios y no por un enlace porque la descarga necesita el token.
   */
  descargarSustento: async (id: string): Promise<Blob> => {
    try {
      const response = await protectedHttpClient.get<Blob>(
        `/rrhh/derechohabientes/sustento/${id}/descargar`,
        { responseType: "blob" },
      );

      return response.data;
    } catch (error) {
      await leerErrorBlob(error);
      throw error;
    }
  },

  /**
   * Adjunta un documento de sustento a un derechohabiente
   *
   * @remarks
   * Los campos de texto van antes que el archivo: el backend los lee cuando
   * recibe el archivo, y los que llegan después no los ve.
   */
  subirSustento: async (
    dto: SubirSustentoDerechohabienteDto,
    file: File,
  ): Promise<void> => {
    const body = new FormData();

    body.append("derechohabiente_id", dto.derechohabiente_id);
    body.append("tipo_documento", dto.tipo_documento);
    if (dto.fecha_emision) body.append("fecha_emision", dto.fecha_emision);
    if (dto.fecha_vencimiento)
      body.append("fecha_vencimiento", dto.fecha_vencimiento);
    body.append("file", file);

    await protectedHttpClient.post(
      "/rrhh/derechohabientes/sustento/abrir",
      body,
    );
  },
};
