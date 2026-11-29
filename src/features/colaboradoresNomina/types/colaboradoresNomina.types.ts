import type { EstadoEmpleado } from "@jyp/shared-contracts";
import type { PaginationMeta } from "@/lib/api/types/api.types";

/** Fila devuelta por `/rrhh/empleado` para la consulta de nómina */
export interface ColaboradorNomina {
  id: string;
  nombre_completo: string;
  nro_documento: string;
  email: string | null;
  estado_laboral: EstadoEmpleado;
  activo: boolean;
  fecha_inicio: string | null;
  fecha_cese: string | null;
  area: { nombre: string };
  cargo: { nombre: string };
  jornada: { nombre: string } | null;
}

/** Filtros soportados en la consulta de colaboradores de nómina */
export interface ColaboradoresNominaFilters {
  page: number;
  limit: number;
  search?: string;
  activo?: boolean;
}

/** Página paginada de colaboradores para nómina */
export interface ColaboradoresNominaPage {
  items: ColaboradorNomina[];
  pagination: PaginationMeta;
}
