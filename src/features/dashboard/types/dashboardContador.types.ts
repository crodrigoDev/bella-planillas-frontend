import type { EstadoPlanilla } from "@/features/planillas/types/planillas.types";

/** Estados de planilla visibles en el dashboard del contador */
export type EstadoPlanillaDashboard = Exclude<EstadoPlanilla, "EN_REVISION">;

/** Totales de las planillas de un mes */
export interface ResumenPlanillasMes {
  periodo: string;
  total: number;
  neto_total: number;
  por_estado: Record<EstadoPlanillaDashboard, number>;
}

/** Neto total y cantidad de planillas del mes anterior para comparar variación */
export interface ResumenPlanillasAnterior {
  periodo: string;
  total: number;
  neto_total: number;
}

/** Totales de asistencia del mes obtenidos del cierre mensual */
export interface ResumenAsistenciaMes {
  total: number;
  aprobados: number;
}

/** Cantidad y monto total de adelantos aprobados pendientes de entrega */
export interface ResumenAdelantosPendientes {
  cantidad: number;
  monto_total: number;
}

/** Planilla abierta pendiente de validar, lista para mostrarse en el dashboard */
export interface PlanillaPendiente {
  id: string;
  colaborador: string;
  estado: EstadoPlanillaDashboard;
  neto_a_pagar: number;
}

/** Información consolidada del dashboard del contador */
export interface DashboardContadorData {
  metadata: { periodo: string };
  actual: ResumenPlanillasMes;
  anterior: ResumenPlanillasAnterior | null;
  pendientes: PlanillaPendiente[];
  asistencia: ResumenAsistenciaMes | null;
  novedades_pendientes: number | null;
  adelantos_pendientes: ResumenAdelantosPendientes | null;
}

