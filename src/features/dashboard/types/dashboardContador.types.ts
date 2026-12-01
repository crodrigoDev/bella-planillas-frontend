import type { EstadoPlanilla } from "@/features/planillas/types/planillas.types";

/** Totales de las planillas de un mes */
export interface ResumenPlanillasMes {
  periodo: string;
  total: number;
  neto_total: number;
  por_estado: Record<EstadoPlanilla, number>;
}

/** Planilla que aún no está validada, lista para mostrarse en el dashboard */
export interface PlanillaPendiente {
  id: string;
  colaborador: string;
  estado: EstadoPlanilla;
  neto_a_pagar: number;
}

/** Información consolidada del dashboard del contador */
export interface DashboardContadorData {
  metadata: { periodo: string };
  actual: ResumenPlanillasMes;
  anterior: ResumenPlanillasMes;
  pendientes: PlanillaPendiente[];
}