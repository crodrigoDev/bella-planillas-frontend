import type { PaginationMeta } from "@/lib/api/types/api.types";

/** Banco disponible para cuentas de sueldo y CTS */
export interface BancoNomina {
  id: string;
  nombre: string;
}

/** Administradora de fondo de pensiones */
export interface AfpTipo {
  id: string;
  id_regimen: string;
  nombre: string;
  regimen_pension: { nombre: string };
}

/** Comisiones y aportes de una AFP en un rango de fechas */
export interface ComisionAfp {
  id: string;
  afp_id: string;
  afp_nombre: string;
  periodo_inicio: string;
  periodo_final: string;
  aporte_obligatorio: number;
  comision_sobre_ra: number;
  prima_seguro: number;
  comision_mixta: number;
}

/** Filtros del listado paginado de comisiones de AFP */
export interface ComisionesAfpFilters {
  page: number;
  limit: number;
  afp_id?: string;
}

/** Página de comisiones de AFP con su paginación */
export interface ComisionesAfpPage {
  items: ComisionAfp[];
  pagination: PaginationMeta;
}

/** Estado calculado de vigencia de una comisión según la fecha actual */
export type EstadoVigenciaComision = "VIGENTE" | "VENCIDA" | "PROXIMA";

/** Pestaña activa de la página de AFP y bancos */
export type VistaCatalogosNomina = "comisiones" | "bancos";
