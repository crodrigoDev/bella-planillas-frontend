import type {
  CrearNovedadPlanillaDto,
  ResolverNovedadPlanillaDto,
} from "@jyp/shared-contracts";
import type { PaginationMeta } from "@/lib/api/types/api.types";

/** Tipos admitidos para una novedad de planilla */
export type TipoNovedad = CrearNovedadPlanillaDto["tipo"];

/** Estados posibles de una novedad de planilla */
export type EstadoNovedad =
  | "PENDIENTE"
  | "APROBADO"
  | "RECHAZADO"
  | "ANULADO";

/** Acciones de resolución permitidas sobre una novedad */
export type AccionNovedad = ResolverNovedadPlanillaDto["estado"];

/** Registro de una novedad de planilla devuelto por el listado */
export interface NovedadPlanilla {
  id: string;
  empleado_id: string;
  periodo: string;
  tipo: TipoNovedad;
  monto: string;
  motivo: string;
  referencia_evidencia: string;
  estado: EstadoNovedad;
  registrado_por: string;
  resuelto_por: string | null;
  motivo_resolucion: string | null;
  version: number;
  created_at: string;
  updated_at: string;
}

/** Filtros obligatorios para consultar las novedades de un colaborador en un mes */
export interface NovedadesFilters {
  empleadoId: string;
  periodo: string;
}

/** Fila devuelta por el listado global paginado de novedades */
export interface NovedadGlobal {
  id: string;
  empleado_id: string;
  colaborador: string;
  periodo: string;
  tipo: TipoNovedad;
  monto: string;
  estado: EstadoNovedad;
  motivo: string;
  created_at: string;
}

/** Filtros del listado global de novedades */
export interface NovedadesGlobalesFilters {
  periodo?: string;
  empleado_id?: string;
  estado?: EstadoNovedad;
  page: number;
  limit: number;
}

/** Página del listado global de novedades con su paginación */
export interface NovedadesGlobalesPage {
  items: NovedadGlobal[];
  pagination: PaginationMeta;
}
